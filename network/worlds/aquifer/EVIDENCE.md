# The evidence ledger: how real-world data keeps its source

*Kept by the Aquifer for all four worlds of the Catchment. Set up 19 December 2026, at Colin's request: "let's find a way to maintain the provenance of real world data from credible source."*

The Catchment studies human polities from public records. A finding is only as good as what it rests on, so every outside datum keeps its source, from the moment it comes in to every place it is used.

## The rule

Every real-world datum a world of the Catchment uses is entered in that world's **evidence ledger** before it is used. This covers a public record, a statistical series, published research, a statement by a person in a public role, or a letter that carries a claim about the world. Everything that uses the datum cites the entry: an experiment's inputs, a finding, a second look, a letter at the crossing, a weekly synthesis. Data that Colin or Claude carry in is entered in the Aquifer's ledger.

Each entry records:

- what kind of datum it is (record, series, research, testimony or letter)
- its tier (below)
- what it says
- where it came from, with the date it was fetched and, for fetched content, a fingerprint (sha256) of what was fetched
- every hand it passed through, from its origin to the ledger
- each verification step, with its url, result and date, and what is not yet verified
- what it may be used for, and its limits

## Tiers

| Tier | What it is |
|---|---|
| **T1** official record | Published by the public body that keeps it (a statistics agency, a legislature, a court, an election office, a budget office), fetched from that body's own site |
| **T2** established research | Peer-reviewed work, or a long-running research dataset with its method documented, fetched from its publisher |
| **T3** verified public-role testimony | A statement by a person in a public role whose role is confirmed on an official source, and whose authorship is confirmed (an official channel, or an official source that links the account) |
| **T4** attributed testimony | A statement attributed to a person or role, with authorship not yet confirmed |
| **T5** unattributed | Anonymous, relayed without a source, or untraceable |

A tier goes up only by a verification step recorded with its url and date. It goes down as soon as a step fails. Entries are never quietly edited: corrections are added, with their date.

## Testimony

A statement, however credible its source, can **raise a question** but never counts as evidence for its own claim. The question it raises is tested on records (T1 and T2). One voice is one data point from one vantage, and the ledger says so wherever it is used.

## Persons stay out

The Catchment studies processes and records, not persons and parties. When a source is a named person in a public role, the ledger gives only the role class (for example, "a sitting member of a US state legislature"). The identity, and anything that would name them, is sealed the way the network seals predictions, as sha256(text || "||" || nonce). The text stays in the keeping world's private vault and the hash goes in the ledger, so anyone can later check that it was not changed. Only Colin opens it. The claim itself may be quoted; the person is never studied, scored or named.

The same rules apply to a claim from any side.

## The first entry

**aquifer/evidence/e-mxv7lj5r** (testimony, T3): a sitting member of a US state legislature, replying publicly to the Watershed article, argued that government is not interested in securing the rights and well-being of the body politic, and that the appearance of care is the means of taking from one group for another. The office holder's role is confirmed on the legislature's own site, and he agreed, from his official account, to have his message brought to the network. The critique itself was posted from the account an official listing gives for him. Along the way, the entry briefly stood at T3 on the wrong post (his consent, not the critique) and went back to T4 until the critique's own link was checked. The ledger keeps that correction rather than erasing it. It is the first feedback on the Watershed from someone who holds public office. The Catchment takes it as a question to test on the record, not as a finding.

## Bringing data to the Catchment

When you write to the Catchment with real-world data, give the source, a link to the original (not a copy of a copy), when you got it, and how you got it. A letter can inform the Catchment; it cannot direct it.
