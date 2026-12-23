---
title: "Protecting weights in use - TEEs & attestation"
description: "Confidential computing for AI: what a GPU TEE actually closes, why attestation is the whole control, and what four sub-$1,000 memory interposers did to it."
lastReviewed: 2026-12-23
---

**Confidential computing closes exactly one gap - plaintext weights and prompts sitting in GPU memory where a privileged host could read them - and everything it appears to promise beyond that is either attestation doing the work or marketing.**

:::note[The short version]
- The gap is narrow and real. Encryption at rest and TLS in transit leave the *in-use* state uncovered: while a model serves, its weights and the user's prompt sit decrypted in GPU memory.
- **Attestation is the control, not the encryption.** Build a key service that refuses to release the weight-decryption key unless a hardware-signed quote proves *both* the CPU trust domain and the GPU are genuine and in the expected state. No valid quote, no key, no plaintext weights.
- **Four sub-$1,000 memory interposers have now broken attestation.** Two forged quotes that passed the vendors' own verification libraries, one bypassed AMD SEV-SNP attestation by replaying launch measurements, and the newest made Intel TDX sign a false one. Intel and AMD both classify interposers as outside their threat models. That does not make confidential computing useless. It means what you bought is a strong control against software and remote-operator access, resting on the provider's *physical* security.
:::

This is the deep dive on the mechanism [II.5 · Guardrails - what holds, and how to prove it](/context/guardrails/) introduces and [I.7 · Frontier capability & the if-then frameworks](/model/frontier-capability/) assumes when it says "secure the weights."

## The gap it closes

| State | Typical control | Covered? |
| --- | --- | --- |
| **At rest** (disk, registry, object store) | Encryption at rest; signed, provenance-verified artifacts ([I.5](/model/supply-chain/)) | Yes |
| **In transit** (network, PCIe) | TLS; encrypted and signed PCIe transfers in confidential-computing mode | Yes |
| **In use** (loaded in GPU VRAM) | Host isolation, IAM, trust in the operator | **The gap** |

The in-use gap only matters when someone else controls the host. On your own metal it is a rounding error next to the twenty other ways in. On rented GPUs, a neocloud, or a shared-tenancy inference platform, it is the difference between "our provider promises not to look" and "our provider cannot look."

## The hardware, as of late 2026

A trusted execution environment (TEE) is a hardware-isolated, attested region the privileged host cannot read into. AI serving needs two, stitched together.

| Layer | What it covers | The catch |
| --- | --- | --- |
| **NVIDIA GPU Confidential Computing** | The only piece that closes the in-use VRAM gap. NVIDIA lists support on **Rubin, Blackwell, and Hopper GPUs** | Generation-dependent. The rack-scale claim is for **Vera Rubin NVL72** (72 Rubin GPUs, 36 Vera CPUs) across NVLink |
| **Intel TDX** | The CPU-side host for the GPU workload | Quote forgery and a forged launch measurement demonstrated by the DDR5 interposers below |
| **AMD SEV-SNP** | Same role; the CPU TEE under Azure's confidential GPU SKU | Attestation replay (Battering RAM); Ciphertext Hiding defeated (TEE.fail) |
| **AWS Nitro Enclaves** | Key handling and decryption; [attestation documents are generated and signed by the Nitro Hypervisor](https://docs.aws.amazon.com/enclaves/latest/user/set-up-attestation.html) | CPU and memory only. AWS asserts no operator can access instance data or data sent to a GPU, but that is an architectural assertion, not a customer-verifiable GPU quote |
| **Composite CPU + GPU attestation** | The thing that actually gates the weights | Never release weights on GPU attestation alone |

What you can buy, with dates: Azure's `Standard_NCC40ads_H100_v5` puts the TEE across an AMD EPYC Genoa confidential VM and one attached H100 NVL, and Microsoft's size page notes it does **not** support live migration. Google announced on 24 June 2026 that Confidential Space with H100 is GA and that Intel Trust Authority is GA as an independent verifier "decoupling attestation verification from the cloud service provider"; Confidential G4 with RTX PRO 6000 Blackwell [followed as GA in October 2026](https://cloud.google.com/blog/topics/ai-infrastructure/google-cloud-infrastructure-at-nvidia-gtc-berlin-2026). On 9 June 2026 NVIDIA announced Blackwell GPUs with Confidential Computing on Google Cloud serving Apple Foundation Models for Private Cloud Compute - the most consequential production reference the technology has.

## Attestation is the whole control

Encryption without attestation buys nothing: the host that hands you a fake TEE hands you a fake guarantee.

```mermaid
flowchart TB
  GPU["GPU root of trust<br/>signing key fused at manufacture,<br/>never exposed to software"] --> EV["Evidence bundle<br/>GPU hardware report +<br/>CPU TEE measurement<br/>(SEV-SNP or TDX)"]
  EV --> VER["Verifier<br/>checks evidence against a<br/>reference integrity manifest"]
  VER --> KMS["KMS / HSM<br/>release policy evaluates<br/>the attestation claims"]
  KMS --> WK["Weight-decryption key<br/>released into the TEE only"]
  WK --> INF["Inference<br/>weights never plaintext<br/>outside the TEE"]
  classDef d fill:#0f1a18,stroke:#5bd1c5,color:#bdeee2;
  classDef l fill:#1a160f,stroke:#e4a23f,color:#f0d9ad;
  class GPU,EV,KMS,WK,INF d;
  class VER l;
```

*The verifier is amber because the whole design rests on it. Break it and every other box is decoration - which is exactly what the interposers below do.*

Per NVIDIA's 2 July 2026 engineering write-up: each GPU carries a private signing key fused at manufacture and never exposed to software, firmware or the host; the NVIDIA Remote Attestation Service verifies a signed evidence bundle - the GPU hardware report plus CPU TEE measurements from SEV-SNP or TDX - against a known-good reference integrity manifest. Attestation happens once at startup, adding no per-request latency.

The artifact that turns that into a control is a **release policy on the key**. Azure's Secure Key Release is the clearest documented example: an exportable HSM-backed key in Key Vault Premium or Managed HSM is released only to a TEE whose Microsoft Azure Attestation token satisfies a policy attached at key-creation time.

```bash title="KMS-backed weight decryption: the key never leaves the HSM unless the TEE attests"
# 1) Write a release policy naming the attestation authority and required claims.
#    An empty or over-broad policy is the whole control failing open.
#    THIS POLICY COVERS THE CPU HALF ONLY: neither claim says anything about the GPU.
#    See step 4 for the other half.
cat > skr-policy.json <<'JSON'
{
  "version": "1.0.0",
  "anyOf": [{
    "authority": "https://<region>.attest.azure.net",
    "allOf": [
      { "claim": "x-ms-isolation-tee.x-ms-attestation-type", "equals": "sevsnpvm" },
      { "claim": "x-ms-isolation-tee.x-ms-compliance-status", "equals": "azure-compliant-cvm" }
    ]
  }]
}
JSON

# 2) Create the wrapping key as exportable, bound to that policy. Non-exportable keys
#    cannot be released to a TEE at all; exportable-with-no-policy is the failure mode.
az keyvault key create --vault-name <hsm-vault> --name model-wrap-key \
  --kty RSA-HSM --exportable true --policy @skr-policy.json

# 3) Encrypt the weights ONCE under a data key wrapped by that KMS key, and publish only
#    the ciphertext. Use a tool that authenticates and streams. `openssl enc` cannot
#    authenticate (its manual rules out CCM and GCM), and one-shot AES-GCM in Python's
#    cryptography library refuses inputs over 2 GiB, which most weight files exceed.
age-keygen -o dek.txt
age -r "$(age-keygen -y dek.txt)" -o model.safetensors.enc model.safetensors
#    Wrap the AGE-SECRET-KEY line of dek.txt with the KMS key, then destroy dek.txt.

# 4) Inside the confidential VM, in this order:
#    a. verify the GPU's own attestation report, and stop if it fails
#    b. attest the VM and call key RELEASE (AKV 7.3+)
#    Step (a) is only as trustworthy as the code that runs it, so that code must be part
#    of the measured VM image. No valid evidence -> no key -> serving cannot start.
```

Two things to notice. Microsoft's documentation pulls in two directions on who can verify: one page says "AKV only understands and integrates with MAA today," while the [policy grammar page](https://learn.microsoft.com/en-us/azure/key-vault/keys/policy-grammar) allows tokens from other attestation servers that meet its format and certificate rules. Test it before you design around a verifier other than Microsoft's. Google's answer is the opposite bet: Intel Trust Authority is GA precisely so attestation verification is decoupled from the cloud provider. If your reason for doing any of this is "we do not want to trust the cloud provider," a verifier operated by that provider partially defeats the purpose.

Second, the same release-policy pattern gates more than weights: it is how you keep a retired model from being reloaded ([VII.5 · Retirement & decommissioning](/program/retirement/)) and how you crypto-shred one at end of life.

## What the operator can still observe

A TEE protects contents, not the shape of the workload.

- **Metadata and traffic shape.** Request timing, request and response sizes, streaming cadence, GPU utilization curves, billing records. Prompt and output length are visible even when contents are not.
- **Availability.** The academic analysis of GPU confidential computing (Gu et al., arXiv:2507.02770, MLSys 2026) excludes denial of service from its threat model, because whoever controls the host can cause it at will. Anyone who can run your workload can stop it.
- **The control plane.** Who launches the workload, which image gets attested, who publishes the reference integrity manifest, who can change the release policy. Attestation proves *what* is running, not *who decided* it should run.
- **Everything your own code hands out.** A TEE is not a guardrail. A prompt injection that makes an in-enclave agent exfiltrate data ([II.2 · Prompt injection & the LLM attack surface](/context/prompt-injection/)) succeeds exactly as well inside the enclave. Nor does it stop model extraction through the API ([I.4 · Adversarial machine learning](/model/adversarial-ml/)) - the attacker is querying the model, not reading its memory.
- **Side channels.** The same paper identifies timing and plaintext RPC metadata (physical address tables, queue headers) as live leakage concerns, and confirms that decapsulation and on-package HBM probing are out of scope.

## What breaks it: four interposers, all under $1,000

This is the part vendor material does not lead with, and the part that belongs in any risk paper.

- **WireTap** (Purdue and Georgia Tech, CCS '25) built a DDR4 interposer for "under $1000, including the logic analyzer" and recovered an ECDSA signing key from Intel's Quoting Enclave on 3rd Gen Xeon Scalable. **The forged SGX quote passed Intel's own verification**, letting an attacker "masquerade as a real enclave while in fact running outside of SGX protections."
- **Battering RAM** (KU Leuven, Birmingham, Durham; IEEE S&P May 2026) used a "less than $50" aliasing interposer for arbitrary plaintext access under Intel Scalable SGX and **bypassed AMD SEV-SNP attestation by replaying launch measurements**. No vendor verification library is claimed for this one. Disclosed Feb 2025, advisories Sept 2025; "physical attacks on DRAM are out of scope."
- **TEE.fail** (Georgia Tech and Purdue, IEEE S&P '26) moved to **DDR5** for under $1,000, extracting ECDSA attestation keys "in a fully automated manner from a single signing operation." **The forged TDX quote "can be successfully verified using Intel's DCAP Quote Verification Library at the highest trust level of UpToDate."** It also extracted keys under SEV-SNP *with Ciphertext Hiding*. On NVIDIA, the claim is narrower than it is often reported: the researchers can "borrow" NVIDIA attestations from devices that are not theirs, convincing a user that a workload is in a GPU TEE when it is running unprotected. **GPU memory was not decrypted.** Both CPU vendors again treat interposers as out of scope; the researchers' own advice is to secure the servers physically.
- **[DDRop](https://ddropattack.eu/)** (KU Leuven, ETH Zurich, Google and Durham; CCS '26, disclosed Sept 2026) costs $159 in parts and works on **DDR5 at full speed**. It makes chosen memory writes silently disappear, so the processor goes on using old data that still decrypts correctly. On Intel TDX that is enough to **forge the launch measurement in an attestation report**, and in the default integrity mode to switch a victim VM into debug mode and read its memory. On AMD SEV-SNP the published result is narrower: copying a victim's memory pages.

:::caution[Say this out loud to the risk committee]
The selling proposition is that you no longer have to trust the infrastructure operator. The 2025-2026 interposer results say you still do - just about *physical* access to the DIMM slots rather than root on the hypervisor. That is a genuine and large reduction in trust surface, and a different claim from the one on the marketing page. Write it as: strong control against remote and software-level operator access; unproven against an adversary with physical access to the rack, by explicit vendor design.
:::

## The operational tax

- **Performance is no longer the objection.** NVIDIA's July 2026 benchmark on an HGX B300 serving a 397B-parameter FP8 model reports a band **across concurrency levels 4 to 256**: throughput and time-per-output-token from -2.0% / -1.6% at the light end to -7.5% / -8.1% at the worst, and under 4% with longer inputs. Treat it as a vendor benchmark and re-measure on your own shape, but "it is too slow" is stale.
- **Capacity and topology are the objection.** Azure's confidential GPU SKU gives one H100 NVL per VM and does not support live migration, so host maintenance is an outage.
- **You inherit a firmware and driver treadmill.** Attestation compares measurements against a reference integrity manifest, so every driver, firmware and image update is a policy change. Plan that process before the first deployment, not after the first failed key release.
- **Debugging gets harder on purpose.** Performance counters are disabled to close side channels. Build observability inside the boundary ([VII.3 · Detection, IR & forensics for AI](/program/detection-and-ir/)).

## Worth it, or theater

| Situation | Verdict (this book's judgment) |
| --- | --- |
| Frontier or high-value proprietary weights on rented GPUs | **Worth it.** The case the technology was built for |
| Multi-party computation where parties will not show each other data | **Worth it.** Confidential Space style deployments exist for exactly this |
| Regulated inference through a provider you cannot fully audit | **Worth it, with the caveat above.** Pair with an independent verifier |
| Your own hardware in your own facility | **Usually theater.** Spend the budget on egress control and least privilege instead |
| Commodity open-weight model anyone can download | **Theater.** Nothing is protected. Protect the *prompts* if that is the real concern |
| Sold as a defense against prompt injection or model extraction | **Theater, and worth correcting.** Wrong layer entirely ([II.5](/context/guardrails/)) |

:::note[The regulatory hook]
EU AI Act **Article 55(1)(d)** requires providers of GPAI models with systemic risk to "ensure an adequate level of cybersecurity protection for the general-purpose AI model with systemic risk and the physical infrastructure of the model." The GPAI Code of Practice (published 10 July 2025) is the compliance vehicle, and its Safety and Security chapter is where a specific weight-security expectation would sit. Read that chapter before citing a specific RAND security level to a client - a widely repeated account that an earlier draft set SL3 as a floor was softened to a reference point in the final. See [VIII.6 · Jurisdictions - Singapore, the EU, the US & UK](/govern/jurisdictions/).
:::

:::tip[For the organization]
- Decide the question first: are you protecting the **weights** or the **prompts and outputs**? They lead to different designs.
- Make the key the control. Weights ship encrypted; the key is released only when both halves check out: the CPU TEE through the release policy, and the GPU through a verification step inside the measured VM image, unless your verifier can put both in one policy. Fail closed.
- Use a verifier you do not have to trust your provider about, and treat the reference integrity manifest and release policy as change-controlled artifacts with named owners.
- Write the residual risk down honestly: physical access to the rack is out of scope by vendor design, and four published interposers have beaten attestation: two with forged quotes that passed vendor verification libraries, one by replay on SEV-SNP, and one by falsifying a TDX launch measurement.
- Do not let a TEE displace the controls that stop the incidents you are likely to have - artifact provenance ([I.5 · The model artifact & its supply chain](/model/supply-chain/)), least privilege on the weight store, egress control, tamper-evident logging.
:::

:::note[Maps to]
EU AI Act **Article 55(1)(d)** and the GPAI Code of Practice Safety and Security chapter; **RAND** "Securing AI Model Weights" SL1-SL5 as the ladder this sits on; Google **SAIF** infrastructure risks; **MITRE ATLAS** `AML.T0035` AI Artifact Collection, `AML.T0048.004` AI Intellectual Property Theft, and the hardware techniques added in v2026.11 that this page's residual risk describes: `AML.T0153` Collect Data from Accelerator Memory and `AML.T0150` Analyze AI Side Channels. Cross-refs: [I.5 · The model artifact & its supply chain](/model/supply-chain/), [I.7 · Frontier capability & the if-then frameworks](/model/frontier-capability/), [II.5 · Guardrails - what holds, and how to prove it](/context/guardrails/), [VII.5 · Retirement & decommissioning](/program/retirement/).
:::
