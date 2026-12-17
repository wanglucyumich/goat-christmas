# Goat Christmas

A little advent calendar. An opening walk, then a street where one door opens on December 17 at 6:30 PM, then one each day from December 25 to January 2. Every present goes into a basket.

## Change the presents

Open `gifts.js`, click the pencil, edit the words between the quotes, and commit. The site updates a minute or two later. The top of the file explains every option.

## Passcodes

The whole site has a passcode, `SITE_PASSCODE`, and so does each door. All of them are in `gifts.js`. They keep the surprise on the page, but they don't hide the files in this repository.

## Check every door early

Add `?preview` to the end of the site's address. Every door opens and nothing is saved.

## Safari and iPhones

Those browsers only start a song after a tap, so the page asks her to press play and opens the present when she does. Add `?preview&tap` to see it in any browser.

## Good to know

- Doors unlock at midnight on the visitor's own device, or at a door's own `time`.
- Opened doors are remembered in that browser only.
- This repository is public, so anyone who finds it can read `gifts.js`.
- Each door needs its date to arrive and its passcode typed in. The passcodes are in `gifts.js`.
- All the sounds and music are made by `sound.js`. There are no audio files.
