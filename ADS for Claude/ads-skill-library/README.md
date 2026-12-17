# ADS Skill Library

**Version 3.3.4** · follows the Accenture Design System (ADS) 3.3

This folder teaches Claude the Accenture Design System (ADS). Once it's installed,
Claude builds pages, prototypes and charts that look and work like ADS: the right
colours, fonts, buttons, spacing and accessibility, without you having to explain them.

---

## Before you start: where does it work?

| You use… | Does this folder work there? |
|---|---|
| **Claude Code** (in the terminal, or the **Code** tab of the Claude desktop app) | ✅ Yes. Follow the steps below |
| **claude.ai**, or the **Chat** or **Cowork** tab of the Claude desktop app | ❌ Not yet. Don't upload this folder or a zip of it. See [Common problems](#common-problems) |
| **Microsoft Copilot** | Use the [ADS agent in Copilot](https://m365.cloud.microsoft/chat/?titleId=T_019e6735-ecbb-3f9a-3025-e89d57f14647&source=embedded-builder) instead. Nothing to install: open the link and ask for what you need |

---

## Install it (about 3 minutes)

You copy one folder into Claude's skills folder. That's all.

### Step 1: Get the folder

Download the `ads-skill-library` folder from the shared OneDrive or Teams location. If
it comes as a `.zip` file, double-click it to unzip it.

### Step 2: Open Claude's skills folder

**On a Mac**
1. Open **Finder**.
2. In the menu bar, choose **Go → Go to Folder…**
3. Type `~/.claude` and press **Return**.

**On Windows**
1. Open **File Explorer**.
2. Click the address bar at the top.
3. Type `%USERPROFILE%\.claude` and press **Enter**.

You're now in your Claude folder. If there's a folder called **skills**, open it. If
there isn't, create a new folder, name it `skills` (all lowercase), and open it.

### Step 3: Drag the folder in

Drag the `ads-skill-library` folder into the **skills** folder.

When you're done, it should look like this:

```
.claude
└── skills
    └── ads-skill-library
        ├── SKILL.md
        ├── README.md
        ├── core
        ├── components
        ├── qa
        └── kit
```

Keep the name `ads-skill-library`. Don't rename it.

### Step 4: Check it worked

Open Claude Code (or the **Code** tab in the Claude desktop app) and type `/ads`. You
should see **ads-skill-library** in the list. If you do, you're done.

### Quick alternative: attach the folder to a session

Don't want to install anything? You can attach the folder to a single session instead.
It's quicker to start, but you have to do it again in every new session.

1. Start a new session in Claude Code.
2. Attach the `ads-skill-library` folder:
   - **Claude desktop app (Code tab):** drag the folder onto the message box.
   - **Terminal:** type `/add-dir ` (with a space), drag the folder into the terminal
     window to paste its location, and press **Enter**.
3. Send this message before your request:

   ```
   Use the ADS skill library in the attached ads-skill-library folder. Read its SKILL.md first.
   ```

Then ask for what you need, as in [Use it](#use-it).

---

## Use it

Just ask for what you need, in your own words. For example:

- "Build an ADS landing page for our new analytics tool"
- "Make a dashboard with a bar chart and a data table, in ADS"
- "Check this page against ADS"

Claude uses the library on its own. To be sure it does, start your request with
`/ads-skill-library`.

---

## Get updates

When UX Studio shares a new version:

1. Open Claude's skills folder (Step 2 above).
2. Delete the old `ads-skill-library` folder.
3. Drag the new one in.

To see which version you have, look at the top of this file.

---

## Common problems

**"A skill cannot contain a plugin manifest" or "Zip must contain exactly one SKILL.md
file"**
You tried to upload the folder, or a zip of it, on claude.ai's "Upload a skill" page.
That page takes one skill at a time, and this folder holds 65 skills that work
together, so it can't take it. Use Claude Code instead and follow
[Install it](#install-it-about-3-minutes).

**"The folder can't be found" when you type `~/.claude` or `%USERPROFILE%\.claude`**
Claude Code creates this folder the first time it runs. Open Claude Code once, close it,
and try Step 2 again.

**`ads-skill-library` doesn't appear when you type `/ads`**
- Check that the folder sits directly inside **skills**, as in the picture in Step 3.
  Unzipping sometimes creates a folder inside a folder
  (`skills/ads-skill-library/ads-skill-library`). If you see that, move the inner folder
  up one level.
- Check that you can see a file called `SKILL.md` straight inside `ads-skill-library`.
- Type `/reload-skills` in Claude Code, or close Claude Code and open it again.

**It works in Claude Code but not in the Chat or Cowork tab, or on claude.ai**
That's expected. Only Claude Code can use this folder for now (see the table at the
top).

---

## What's inside

You don't need to open anything in here. Claude reads it for you.

| Folder | What it is |
|---|---|
| `SKILL.md` | The front door. Tells Claude where everything is |
| `core/` | Brand, colours, fonts, icons, accessibility and writing rules |
| `components/` | One guide per ADS component (buttons, header, table, charts …) |
| `qa/` | Checkers that review what was built |
| `kit/` | The files Claude copies into each build: ADS colours and sizes, components, the gradient image and the Graphik font |

Please don't edit or move files inside this folder. Your changes would be lost at the
next update, and they could break the library.

---

## Questions or problems

Contact UX Studio. If something looks wrong in what Claude builds, tell us. Reports help
us fix the library for everyone.
