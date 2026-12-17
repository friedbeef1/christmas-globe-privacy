# Christmas Globe wish encryption

[How we protect your wishes and the local example](https://christmas.anyinkling.com/#privacy)

Looking for the whole app? [friedbeef1/christmas-globe](https://github.com/friedbeef1/christmas-globe) is the open-source edition, with its own soundtrack and self-hosting configuration. The hashes here apply only to the website at christmas.anyinkling.com.

This repository is limited to the encryption component and its verification. It contains the unminified browser code for creating keys, encrypting, reading and preparing API requests. The page embeds this file unchanged. No bundler, dependencies, account or gift link are needed.

## Reproduce and compare

Check out this revision with LF line endings. Use Node.js 22 or later from the repository directory.

    node verify.mjs --build
    node verify.mjs

The first command deterministically wraps the exact UTF-8 source in the script element used in the website. The second fetches only the public home page without credentials. It compares the revision header, the SHA-256 of the whole page and the embedded script bytes against this release. For an offline comparison of a saved original HTTP response body, run node verify.mjs --file path/to/response.html. A page saved by a browser after rendering may have changed. Future releases need their own manifest. The surrounding website and Worker are outside this component build.

## Who can read a wish in Web 171226 v23?

- **Private is the default.** On a new tree the writer can use their edit link, the organiser can review until the first claim, and the recipient can open the included wishes after the Christmas lock. Other contributors see a private ornament.
- **Shared is optional.** Anyone with the full invitation can read a shared wish as soon as the service makes it available. Forwarding the invitation extends that access. Switching back to private or removing a wish cannot recall copies already read.
- **Review is optional.** The organiser can read and remove a wish without changing its words. Approval starts off. With approval on, a change to a wish needs fresh approval. If there are signed wishes and none are approved, claiming waits. If some are approved, claiming closes review and excludes the rest. Earlier trees may have different permissions.

## What to inspect

In `wish-lock.js`, `generate` creates a P-256 key pair. The private key travels in the fragment of the organiser, recipient and recovery links. The invitation includes the public key and, for sharing-enabled trees, a separate group key derived using HKDF. Access identifiers go to the service. The key material stays in the browser during normal API requests. Link possession does not verify identity.

Each writer has a random 256-bit edit secret. In `seal`, ephemeral P-256 ECDH and HKDF-SHA-256 derive a key for wrapping that secret. Private text is encrypted with the edit secret. A shared version uses a separate content key derived with a fresh salt. Only that version’s content key is wrapped for the group. The invitation alone cannot derive the edit secret or read later private versions. AES-GCM uses a fresh 96-bit nonce and authenticates the tree public key, signed name, type and ornament as additional data.

Compare `request`, `open` and `readShared` to see which fields go to the service and which are used locally. The Worker enforces the date, first claim, available versions and permissions outside this component. The Christmas date is a service rule. Someone with both encrypted records and a complete recipient link could decrypt before Christmas. An organiser who kept that link could claim it first.

Signed names, tree metadata, shared thank-yous and older unencrypted wishes remain readable on the server. Problem reports are separate plain text. Sharing apps can receive the complete links you send. Keep links and private details out of issues and reports.

Use invented words with the local example. Check the Network panel while pressing the button. The example uses `generate`, `seal` and `open` locally. This check covers one response and the published component. Other scripts, a compromised device or a modified website could capture text or keys. This is not an independent security audit.

The hosted site counts ten actions only if you opt in under Daily usage totals. The browser uses empty, same-origin requests. Our server sends daily totals to Google Analytics. There is no Google Analytics browser script. The local encryption example makes no analytics request. The page hash can verify client code. It cannot verify server behaviour.
