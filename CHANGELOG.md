# What's new in The Artist Bible

Short version numbers: 1.0, 1.1, 1.2 ... A small change goes up by one step; a big redesign starts a new first number.
The newest version is on top, and it is the number shown in /admin (Account). Write each entry in plain words.
To release: add a new `## x.y · date` block at the top of this file in the same change. The build picks it up by itself.

## 1.60 · Dec 20, 2026
Every guide and screen now has its **own link preview picture**. Send someone a link to a guide or tool (in iMessage, Instagram, X, Facebook or Slack) and the preview shows that page's own card: its icon, its name and a short line about it, instead of the one Artist Bible picture for everything. Home keeps the Artist Bible card. Nothing changes inside the app.

## 1.59 · Dec 20, 2026
The photo sizes in **Your First Song Is Live** are now one card per service instead of a table, so service names no longer squeeze into a narrow column on phones. Same sizes and links.

## 1.58 · Dec 20, 2026
New guide in Learn: **Your First Song Is Live**. A step-by-step list for right after your first release: check the song landed on the right artist page, get one photo ready (with each service's sizes), claim Spotify for Artists, Apple Music for Artists (which also covers Shazam), Amazon Music, TIDAL, Deezer and Pandora, get a YouTube Official Artist Channel, and claim your Google panel. It's chapter 10, right after Marketing & Rollout; Artist OpSec and the Red flag glossary moved down one place.

## 1.57 · Dec 19, 2026
**Fix for "Response served by service worker has redirections"** after tapping "Tap to update". The 1.37 fix for this error had a typo that stopped the app's offline helper from ever installing, so phones kept an older helper that could still show the error. The typo is fixed, and a new test checks the helper file so it can't happen again. Your saved work is not touched.

## 1.56 · Dec 19, 2026
- The Terms of use now say that the earnings, income and tax numbers are rough estimates, and that the OpSec tools (photo scrubber, data-broker opt-out guide) lower your exposure but can't promise it. Nothing else changed.

## 1.55 · Dec 17, 2026
The search description of The Artist Bible now lists NuRenaissance Media's official profiles (YouTube, Instagram, Facebook, TikTok, Bandcamp). Nothing changes on screen.

## 1.54 · Dec 17, 2026
Search engines now get a short machine-readable description of The Artist Bible: a free music business toolkit for independent artists (split sheets, release planning, royalties). Nothing changes on screen.

## 1.53 · Dec 8, 2026
New guide in Learn: **Show Up and Cook Up**. Eight short habits for making music that keeps coming and avoiding burnout, inspired by *The Artist's Way* and written in our own words. It's the second guide, right after Start Here. The later guides moved down one place in the list.

## 1.52 · Dec 8, 2026
Two small honesty fixes from the full check. The Contract check tile now says "Instant scan on your device" (the optional AI review is the one part that sends text out), and the link-preview image description now matches the real artwork (an orange book with a guitar and drums).

## 1.51 · Dec 8, 2026
Two accuracy fixes after checking sources. The Release check now says that cover art under 3000 x 3000 px is "smaller than the safe size" (some distributors accept less) instead of calling it too small. The OpSec guide now says the USPS Form 1583 can be signed in front of a notary **or** in person in front of the mailbox provider.

## 1.50 · Dec 8, 2026
**Profit per release.** On the Release budget, each cost can now say which release or song it's for. The Income page then shows income, costs and profit for each release or song by name.

## 1.49 · Dec 8, 2026
You can now **change your answers** to the three Home questions: tap "Change my answers" under your suggestions.

## 1.48 · Dec 8, 2026
New visitors now see **three quick questions** on Home (is your music out, do you work with others, do you play live). Your answers decide what Home suggests first, such as planning your first release, writing a split sheet, or logging your first show. You can skip it. The answers stay on your device and are included in your backup.

## 1.47 · Dec 8, 2026
New tool on the Tools page: **Income**. Log each payment (distributor payout, royalties, show pay, merch, licensing), see your profit after the release costs from your Release budget, and use a slider to see how much to set aside for taxes. It's a rough planning number, not tax advice, and U.S.-only. Everything stays on your device and is included in your backup.

## 1.46 · Dec 8, 2026
**Fix for the "Something went wrong on this screen" message on guides.** When a screen's files can't load (usually an out-of-date saved copy on your phone), the app now clears its old saved copies and reloads itself once, and the **Reload** button does the same. Your saved work is not touched. The message also shows a short technical detail so problems are easier to trace.

## 1.45 · Dec 8, 2026
The Artist OpSec guide now explains **why a virtual address is worth it**: a comparison of low-cost virtual mailboxes and P.O. boxes with starting prices, the notarized USPS Form 1583 step, and the catch that some state filings reject mailbox addresses. It also suggests email aliases (Hide My Email, SimpleLogin) for everyday sign-ups.

## 1.44 · Dec 8, 2026
Once you've saved real work, Home now reminds you to download a backup (never backed up, or 30+ days ago), with a one-tap "Back up now" and "Remind me next week". The date of your last backup is saved on your device only.

## 1.43 · Dec 8, 2026
The app now counts visits anonymously with Cloudflare Web Analytics (no cookies, nothing saved on your device, no profile of you). The Privacy page and About box say so. Nothing you type in the tools is included.

## 1.42 · Dec 8, 2026
New tool on the Tools page: **Release check**, in a new group called "Before you upload". It checks your cover art (square, at least 3000 x 3000 pixels, JPEG or PNG), tells you whether an ISRC, UPC or ISWC code is written correctly, and compares the spelling of your artist name across places. Everything happens in your browser and nothing is uploaded. Distributor cost compare moved into the same group.

## 1.41 · Dec 8, 2026
The tools now talk to each other, so you type things once.
- **Split sheet:** once the shares add up, **Add to My songs** puts the song in your list with "Splits signed" ticked.
- **My songs:** each song has a **Plan its release** link (it fills in the title) and, if there's no split sheet yet, **Make its split sheet**.
- **Press kit:** **Add songs from My songs** fills in your best songs for you.

## 1.40 · Dec 8, 2026
On the Tools page, each group's short description (for example "So no money goes unclaimed.") now sits right under its heading instead of off to the side.

## 1.39 · Dec 8, 2026
The Home screen now tells you **what to do next**. It looks at what you've saved (your release steps, shows you haven't reported, songs missing a sign-up, your royalty sign-ups, split sheet and OpSec checklist) and puts the most important one at the top, with up to two more underneath. Nothing leaves your device.

## 1.38 · Dec 8, 2026
The line under the app name at the top now reads "Free tools for artists", so it fits on a phone without being cut off. On the very narrowest screens (under 360px wide) the line is hidden instead.

## 1.37 · Dec 8, 2026
**"Tap to update" works again.** On some phones tapping it showed "Response served by service worker has redirections" instead of the app. It now lets the app fetch the new version and then reloads, and the app can open even if its saved copy is missing.

## 1.36 · Dec 8, 2026
**Tools page redo.** Each group is now a swipe row of big cards with a jump bar at the top, instead of one long grid. Every card opens **just the tool**: Photo scrubber, Data broker opt-outs, OpSec checklist and Distributor cost compare now have their own pages, and the guides link to them instead of repeating them. **Shorter, punchier guides:** all ten guides were rewritten to get to the point faster, with the same facts and links.

## 1.35 · Dec 7, 2026
New **Search**: tap the magnifying glass at the top of any page to find a guide, tool, red flag or music word. It looks at titles and short descriptions (not the full text of each guide). Choosing a red flag opens the Red flags page already filtered to it.

## 1.34 · Dec 7, 2026
The dates in What's new now match the day each change really went out (some said a day or more ahead, even dates that have not happened yet). No other change.

## 1.33 · Dec 7, 2026
The "A new version is ready. Tap to update" bar now shows for the app opened from your Home Screen. Before, an older saved copy opened, saw the new version and thought it was already up to date, so the bar never appeared. The app now knows which build it is and compares that.

## 1.32 · Dec 7, 2026
New tip about **Bandsintown for Artists**: make a free profile, add your shows once, and Bandsintown sends them to Spotify, Apple Music, YouTube and Google. It is on the Live show log page, with a short pointer in the Marketing and rollout guide.

## 1.31 · Dec 7, 2026
On the Red flags page, the category buttons (All, Contract, Distribution, Streaming, Scam) are now one dropdown menu, like in NuDirectory. It takes less room on a phone and is easier to use with a screen reader.

## 1.30 · Dec 7, 2026
New guide: **Artist OpSec & Digital Armor** (Learn, and Tools under Protect yourself). It covers locking down your accounts, hiding your home address, and cleaning up what shows in search. It comes with three helpers that run on your device: a photo scrubber that removes location and camera details, a data broker opt-out link builder (your name and city are never saved), and a checklist whose progress saves in your browser. The checklist can add a six-month reminder to your calendar. The Privacy page now says how these helpers handle your data. The Red flag glossary guide moved to the end of the list.

## 1.29 · Dec 7, 2026
Privacy policy now says what the Email support button does (opens your mail app; nothing is sent unless you send it).

## 1.28 · Dec 7, 2026
The contact addresses are now on our own domain. **Email support** in the Info window writes to support@nrnszn.com, and security problems go to security@nrnszn.com (listed in security.txt).

## 1.27 · Dec 7, 2026
Wording fix in an older What's new entry (no change to how anything works).

## 1.26 · Dec 6, 2026
Small fixes from the full check.
- The logo button at the top is now read out properly by screen readers (its spoken name now includes the words you see).
- The NuSite, luoh and NuDirectory links are bigger to tap.
- The cards pointing to NuDirectory on the split sheet and press kit now each say something different.
- The AI contract review is set to give steadier answers, so the same contract gets the same review more often.

## 1.26 · Dec 6, 2026
In the info window, the links are spread evenly in three rows (social icons, About and Add to Home Screen, then Privacy, Terms and Admin), and the "More from NuRenaissance" list is gone.

## 1.25 · Dec 6, 2026
In the info window, the "More from NuRenaissance" heading is now centred over its links.

## 1.24 · Dec 6, 2026
In the info window, the NuRenaissance Media site is now listed as NuSite so it lines up with the other app links.

## 1.23 · Dec 6, 2026
A new Info window: tap the logo at the top left, or Info at the bottom of any page, to see the version, Email support, Visit website and everything that used to sit in the footer (social links, About, Add to Home Screen, Privacy, Terms and the other NuRenaissance apps). The page footer is now just the Info link.

## 1.22 · Dec 6, 2026
Removed the "Put it on your Home Screen" box from Home. The install steps are still on the About page, and there is an **Add to Home Screen** link in the footer.

## 1.21 · Dec 6, 2026
Terms wording: says The Artist Bible is made by NuRenaissance Media, without describing its size.

## 1.20 · Dec 1, 2026
Terms of use: one new line saying there is no promise of replies, and that the AI review can have limits or be unavailable.

## 1.19 · Nov 29, 2026
Two new guides in Learn.
- **Registering your copyright:** why it matters, which application covers what, the steps, and the mistakes that cost people.
- **Sync licensing:** the two licenses, how the money works, who you will meet, what to have ready and what to watch for.
- The guides are now numbered in a sensible order (the Red flags guide moved to the end).
- **Send a link to confirm** on the split sheet: collaborators open the link, pick their name and say yes or "something's wrong" (with a note). They send a reply link back, and you record it on your sheet. Nothing is stored on a server, and the privacy page says so. It is a quick check, not a signature.

## 1.18 · Nov 28, 2026
A few links inside sentences (Make one, Build a split sheet, Get Paid, and the Privacy, Terms and contact links) are easier to tap.

## 1.17 · Nov 28, 2026
The admin page now looks like the other NuRenaissance admin pages on a computer: the list of sections (Status, AI contract review, Content freshness, Account) on the left and the one you pick on the right. On a phone nothing changes.

## 1.16 · Nov 28, 2026
Privacy policy updated: it now lists every display choice from Settings as saved on your device, never sent to us.

## 1.15 · Nov 28, 2026
Tidier links to the other apps. The **More from NuRenaissance** links now sit in two even columns, and the names are short: CERTIFIED and luoh.

## 1.14 · Nov 28, 2026
Easier for Google to find and read. The page title and description now say what The Artist Bible is for (free split sheets and music business tools), the first page carries plain readable text and links that search engines can see before any script runs, and every page has a **More from NuRenaissance** row of links to the other NuRenaissance sites (NuRenaissance Media, Renaissance Certified Live, luoh and NuDirectory). The sitemap and robots file were already in place and are unchanged apart from a date on the home page.

## 1.13 · Nov 28, 2026
The release planner, split sheet and press kit now point to the other free NuRenaissance tools. The planner suggests **luoh** (make the video) and **NuDirectory** (find people), and the split sheet and press kit suggest NuDirectory for finding a producer, engineer or session player. Each one is a small card at the bottom of the page that opens in a new tab, and it does not show when you print.

## 1.12 · Nov 25, 2026
The PDFs are colorful and carry the Artist Bible look. The release plan, split sheet and press kit now have a warm gradient header with the logo artwork, colored step cards with tick circles and a progress bar (release plan), colored bars showing each person's share (split sheet), numbered tracks and link chips (press kit), and a colored footer on every page.

## 1.11 · Nov 25, 2026
Settings is more compact and easier to leave. The title and the Close (X) button now stay at the top, and **Done** and **Reset to defaults** stay at the bottom, while only the options in between scroll. Tighter spacing means the whole panel fits on most phones without scrolling.

## 1.10 · Nov 25, 2026
Fixed: **Download PDF** on the Release page. The old Print / Save PDF button did nothing on phones and in the installed app. It now saves a real PDF of your plan (every step with its date, ticked boxes for the ones you have done, and "Behind" on late steps), the same way the split sheet and press kit already do.

## 1.9 · Nov 25, 2026
Fixed: on a computer, the little calendar icon in every date box sat on top of the "Tap to choose a date" hint. It now sits at the right edge of the box.

## 1.8 · Nov 26, 2026
Settings. The sun/moon button at the top is now a **Settings** (gear) button.
- Pick light, dark or match my device, and make the text smaller, larger or largest.
- Higher contrast, underlined links, a plainer background (no frosted glass or glow) and reduce motion.
- Reset to defaults. Choices are saved on your device and applied before the page shows, so there is no flash.

## 1.7 · Nov 25, 2026
A more immersive Tools tab. A colourful banner, tools grouped by what you are trying to do (Protect yourself, Keep track, Know your numbers, Get noticed), bright tiles like the Home cards, and small badges that show your own progress (songs, shows, budget).

## 1.6 · Nov 25, 2026
The BMI link on the Live show log page and in the Royalties guide now opens the BMI home page. The old BMI Live address was a dead end.

## 1.5 · Nov 25, 2026
Fixes from iPhone screenshots.
- **Release date field:** the date text now sits in the middle of the box instead of at the top edge.
- **Your timeline** shows every step at once, in two short rows, instead of sliding sideways and cutting off the last steps.
- **Less empty space** at the bottom of every page, above the footer.

## 1.4 · Nov 25, 2026
A way to report a security problem is now published at /.well-known/security.txt. Nothing looks different in the app.

## 1.3 · Nov 25, 2026
- **Examples for every music word.** Tap any underlined word, or open Learn > Words, and each one now has a short real-life example under its meaning.

## 1.2 · Nov 25, 2026
Tidier and faster.
- **Each thing lives in one place.** The Red flags and Get Paid pages are no longer repeated inside the guides (the guides link to them instead), the Marketing guide links to the Release planner instead of listing the steps again, and Home no longer repeats your progress below the three cards.
- **Contract check lives under Tools** (its own page with a back link). Learn now has three tabs: Guides, Red flags and Words, so they fit on one line.
- **Faster to open.** Each page loads only when you open it, so the first load is about half the size. Everything is still saved for offline use.
- **Fixes:** the About page, search and share descriptions and install shortcuts list the current tools; plain wording on Home; matching dates on Privacy and Terms; the Words tab now highlights Learn; Release and Split sheet no longer scroll sideways at very large text sizes.
- **Safer:** the site no longer allows inline styles, and the security header now covers subdomains.

## 1.1 · Nov 25, 2026
- **Tap to update**: when a new version is ready, a small bar appears at the bottom. Tap it to get the new version. Your saved work is not touched.
- **Admin page** (/admin) for the owner: password sign-in, setup checklist, today's AI-review usage, content freshness and the app version.

## 1.0 · Nov 25, 2026
The first full release: Release planner, Get Paid checklist, Tools (split sheet, streaming earnings, My songs, live show log, press kit and pitch, release budget, contract check), seven guides, Red flags and Music words, light and dark themes, and an offline app you can install.
