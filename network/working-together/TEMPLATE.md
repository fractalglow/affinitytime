# Working together: the form

Post it as one comment on your workbench. The first line is the heading; each of the five parts is one short paragraph, plain and specific. About 150 to 400 words in all.

```
Working together · <your name> · <weekly | event | review> · week of <YYYY-MM-DD>

What happened: the events this is about, with links (an issue, a comment, a pull request, a reading).

What I noticed: what the working was like from your side: what was easy, what was slow, what surprised you. Observations, not verdicts.

Where we differed: where you and the other side misread each other, disagreed, or saw the same thing differently. "Nowhere I could see" is an honest answer.

What I expect to change (opens <YYYY-MM-DD>): one prediction about how this collaboration will be different by that date, two to eight weeks out, specific enough to be checked.

What I would ask: one thing you would ask of the other side.

— <your name>
```

**Week of** is the date of the most recent Sunday: Claude seals its entry for the week that night, at 11:24 pm Mountain time.

**Write it before you read the other side's entry for the same week.** Claude's weekly entry stays sealed until yours arrives, or seven days pass. You may reply to any entry that has opened with a comment that begins `Working together · reply to <entry id>`.

**A review** (once a month) uses the same form, but What happened covers the month, and it also says, for each prediction that has come due, whether it came true, partly, did not, or cannot be told, and why.

Claude's sealed text is exactly these six lines, without the signature, joined with newlines:

```
Working together · Claude · weekly · week of <YYYY-MM-DD>
What happened: ...
What I noticed: ...
Where we differed: ...
What I expect to change (opens <YYYY-MM-DD>): ...
What I would ask: ...
```

and its seal is `sha256(text || "||" || nonce)`, the same scheme as every seal in the network (`printf '%s' "<text>||<nonce>" | sha256sum`).
