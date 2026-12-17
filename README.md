# Christmas Globe wish encryption

[How we protect your wishes and the local example](https://christmas.anyinkling.com/#privacy)

This repository is limited to the encryption component and its verification. It contains the unminified browser code for creating keys, encrypting, reading and preparing API requests. The page embeds this file unchanged. No bundler, dependencies, account or gift link are needed.

## Reproduce and compare

Check out this revision with LF line endings. Use Node.js 22 or later from the repository directory.

    node verify.mjs --build
    node verify.mjs

The first command deterministically wraps the exact UTF-8 source in the script element used in the website. The second fetches only the public home page without credentials. It compares the revision header, the SHA-256 of the whole page and the embedded script bytes against this release. For an offline comparison of a saved original HTTP response body, run node verify.mjs --file path/to/response.html. A page saved by a browser after rendering may have changed. Future releases need their own manifest. The surrounding website and Worker are outside this component build.

## What to inspect

In wish-lock.js, generate creates a P-256 key pair. The invitation carries the public key. The private key stays in the fragment of the organiser, gift and recovery links. The digest checks link integrity against the registered record. Each author gets an independent random 256-bit key in their edit link. seal encrypts UTF-8 text with AES-GCM and a fresh 96-bit nonce. An ephemeral P-256 ECDH exchange and HKDF-SHA-256 derive the key for wrapping that author key. Authentication includes the tree public key, name, type and ornament. This does not verify anyone's identity.

## Sender review in Web 171226 v7

For new trees with the review notice, the organiser can read and remove wishes until the first recipient claim. Earlier trees keep their previous permissions. The writer can still edit their own wish until opening time. New and edited wishes are included automatically.

In request, look for the moderated flag on creation and submission. Review uses the organiser’s private key locally to open one encrypted wish. The organiser does not receive an edit link. Removal sends a slot number and a reference for the version reviewed. Server permissions, matching that version and closing review after claim are enforced by the Worker, outside this source comparison. Closing review cannot recall copies already read.

Read request for the fields passed to the website. The server uses access identifiers, enforces the Christmas date and accepts the first claim. The date is not a cryptographic time lock. Someone with a copy of both the encrypted records and a complete gift link could decrypt before Christmas. An organiser who saved the gift link could claim it first. Signed names, tree metadata, shared thank-yous and older unencrypted trees remain readable on the server. Sharing apps can receive complete links. Keep private links out of issues and public reports.

Use only invented words with the example. Check the Network panel while pressing the button. The example uses generate, seal and open locally. Neither this check nor comparing a single response proves that all browsers receive the same code. Other scripts, a compromised device or a modified site could capture text or keys. This is source transparency, not an independent security audit.
