# Little Lights wish encryption

Created by James Yeang · An Any Inkling project

The original verification code in this edition is available under the [MIT licence](LICENSE).

[How we protect your wishes and the local example](https://christmas.anyinkling.com/#privacy)

## Check Little Lights · Web · 231226 v4

**What is private?** On a new personal tree, the words of a private wish are encrypted before upload. Database access alone does not give the operator the keys to read those words. The writer, the organiser and the person who claims the recipient link can read them. The organiser can keep a copy. Names, tree titles, ornament choices, dates, link identifiers and posted thank-yous remain visible to the service. Group links have a different audience.

The three optional Little Lights wishes are built into the page. When the organiser rewrites one, the browser encrypts the new words and signs the wish with the organiser’s name.

**Try it without signing in.** Open [How we protect your wishes](https://christmas.anyinkling.com/#privacy) and use made-up words under “Try it here”. Open the Network panel before pressing the encryption button. No request is needed to encrypt or decode the example. This tests the local example only.

### Check the public site

Use Node.js 22.13 or later, Git and LF line endings. Only use the public homepage. Never give a checker, AI tool or issue tracker your private tree URL, keys or messages.

```sh
git clone https://github.com/friedbeef1/christmas-globe-privacy.git
cd christmas-globe-privacy
node verify.mjs
```

No packages or account needed. The command checks the public revision, response headers, complete SHA-256 digest and embedded encryption code. See [the manifest](release.json) and [the verifier](verify.mjs). Run `node verify.mjs --build` to produce the encryption script element by itself.

### Check a saved response offline

Download [check.html](check.html) using GitHub’s **Download raw file** control, open it locally and select the unmodified response body from the public homepage. Or run `node verify.mjs --file public-response.html`. These checks cover file bytes only. A browser’s Save Page command can change the bytes. To capture a direct download use `curl -fsS https://christmas.anyinkling.com/ -o public-response.html`.

### Rebuild the full browser page

Use [the pinned source](https://github.com/friedbeef1/christmas-globe/tree/c4d3893ae01e4def44001ec456ce48500f6aa182) in a clean directory.

```sh
git clone https://github.com/friedbeef1/christmas-globe.git
cd christmas-globe
git checkout --detach c4d3893ae01e4def44001ec456ce48500f6aa182
npm ci --ignore-scripts
curl -fsS https://christmas.anyinkling.com/ -o public-response.html
node build.cjs --verify public-response.html
```

The build takes only the base64 music from the already hash-checked response. It independently builds all executable browser code and markup from source, then compares the complete page. The original soundtrack is excluded from the repository. The default self-hosted build uses its own music and settings.

### What the check means

A match says what one response contained. It cannot establish what another browser received, prove server behaviour, or prevent someone with control of future code from changing the page and capturing secrets. These repositories are maintained by the site author. They enable independent inspection and do not constitute a third-party audit. Save or pin a reviewed commit for future comparison.

## Who can read a wish?

- **Group tree.** The organiser can review and remove wishes. Anyone holding the group link can read included wishes once the group opens. The group can open immediately or on Christmas Day.
- **Personal tree.** Private is the default. On a new personal tree the writer can use their edit link, the organiser can review even after claim, and the recipient can open the included wishes once the tree opens. Other contributors see a private ornament.
- **Shared is optional.** Anyone with the full invitation can read a shared wish as soon as the service makes it available. Forwarding the invitation extends that access. Switching back to private or removing a wish cannot recall copies already read.
- **Prior approval is optional.** The organiser can read and remove a wish without changing its words. Approval starts off. With approval on, a change to a wish needs fresh approval. Only included wishes appear to the recipient. On new trees, approval and signing can continue after claim. Earlier trees may have different permissions.

## What to inspect

In `wish-lock.js`, `generate` creates a P-256 key pair. For new trees the browser makes a 24-byte random organiser secret. A personal tree’s invitation and recipient get separate secrets derived with HKDF-SHA-256. Each link carries its secret after #. The browser sends a SHA-256 lookup value and an AES-GCM encrypted copy of the appropriate key material for each role. The role and lookup value are authenticated. The organiser and recipient can unlock the tree private key. The invitation unlocks only the public key and the shared-wish key.

Check `tokens`, `envelopes` and `resolve`. The encrypted records alone cannot unlock wish text. Recovery, edit and older links can carry keys directly after #. The browser keeps those secrets out of normal website requests. Anyone receiving a complete link can use the access it grants. Link possession does not verify identity.

Each writer has a random 256-bit edit secret. In `seal`, ephemeral P-256 ECDH and HKDF-SHA-256 derive a key for wrapping that secret. Private text is encrypted with the edit secret. A shared version uses a separate content key derived with a fresh salt. Only that version’s content key is wrapped for the group. The invitation alone cannot derive the edit secret or read later private versions. AES-GCM uses a fresh 96-bit nonce and authenticates the tree public key, signed name, type and ornament as additional data.

Compare `request`, `open` and `readShared` to see which fields go to the service and which are used locally. The Worker enforces the date, first claim, available versions and permissions outside this component. Both tree types open immediately by default. A scheduled Christmas lock is a service rule. Someone with both encrypted records and a complete recipient link could decrypt before Christmas. An organiser who kept that link could claim it first.

Signed names, tree metadata, shared thank-yous and older unencrypted wishes remain readable on the server. Problem reports are separate plain text. Sharing apps can receive the complete links you send. Keep links and private details out of issues and reports.

Use invented words with the local example. Check the Network panel while pressing the button. The example uses `generate`, `seal` and `open` locally. This check covers one response and the published component. Other scripts, a compromised device or a modified website could capture text or keys. This is not an independent security audit.

The hosted site counts sixteen types of actions by default. To opt out, turn off “Allow anonymous daily counts” in Help and settings or Privacy. The site also skips counting if Global Privacy Control or Do Not Track is on, or if browser storage is unavailable. The browser uses empty, same-origin requests. Our server sends daily totals to Google Analytics. There is no Google Analytics browser script. The local encryption example makes no analytics request. The page hash can verify client code. It cannot verify server behaviour.
