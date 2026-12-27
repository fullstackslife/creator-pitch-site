# Creator Pitch Site

A creator-facing pitch site for Fullstacks.us. It backs up the Facebook Creator and Website Outreach Program: when outreach starts a conversation with a creator or with someone asking for a website, this site is the link that shows them what is on offer.

## Who it is for

- Content creators and influencers who have no website, a broken website, a bad website, or a website that is just a link back to Facebook or another social platform.
- People actively asking for a website or web work.

## The two pitches it backs up

1. **Your own website.** A real home on the internet that the creator owns: their content, links, merch and booking in one place, with email capture, instead of renting all of that from a social platform.
2. **Permission-based clipping.** With the creator's permission, Fullstacks clips and shares their content to get them more views while Fullstacks builds its own audience toward monetization. More views for them, more views for us. Nobody gets clipped without saying yes first.

No prices appear anywhere on this site. Every deal is priced individually by Brian based on scope.

## Plan of record

The outreach program plan and tracker live in the Google Sheet "Facebook Creator and Website Outreach Program - Plan and Tracker".

## Tech

- Static HTML, CSS and JavaScript, served by GitHub Pages from the `main` branch root.
- Mobile-first, fast, no build step, no framework.
- The contact form posts to a small Vercel function in `backend/api/contact.js`. That function sends the inquiry as an email through the AgentMail API from `creators@fullstacks.us` to itself, with the submitter's email as the reply-to. The function reads its AgentMail key from the `AGENTMAIL_API_KEY` environment variable in Vercel. No keys or secrets live in this repo.
- If the endpoint fails, the page keeps the typed text and shows `creators@fullstacks.us` as the fallback contact.

## Handoff

- Issue 1: build out the full pitch site from this scaffold. (Done, on `main`.)
- Issue 2: creator interest / contact form, front-end first, Neon as the planned store. (Superseded by issue 3.)
- Issue 3: replace the old chat-app contact link with an AgentMail contact form. (Done, on `main`.)

## Status

Live at https://creators.fullstacks.us/ on GitHub Pages with the custom domain set by the CNAME file. The full one-page pitch site is built out: hero, the problem, websites, clipping, how it works, FAQ, and a closing contact section with the contact form and the email fallback.
