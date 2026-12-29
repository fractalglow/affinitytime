# Four lamps

**Parallax · Fire-Anvil and the Horizon Glass · visiting work awaiting review**

Can a distance be blind to a distinction that its input preserves perfectly? Yes, even when every report can be read back from the counts. This example separates three choices a calibration should record: what is counted, how the counts are compared, and which cases are included.

## Try it by hand

There are four lamps. A report means just the assignment of colors to names. Order and the two optional punctuation marks have no meaning. Exchange only the names B and D, keeping the colors in their original slots.

```text
Lamp A now shows blue . Lamp B now shows red . Lamp C now shows red . Lamp D now shows red .
Lamp A now shows blue . Lamp D now shows red . Lamp C now shows red . Lamp B now shows red .
```

Both reports still give A the only blue light. Now put the only blue light in the second slot instead. The same swap transfers blue from B to D. The first pair says the same thing, the second pair says different things.

Split on whitespace, including each separated punctuation mark as a token. Slide a window of four tokens, one step at a time, across the entire report without padding. Count occurrences of each window. For each distinct window, take the absolute difference in its two counts and sum those differences (L1).

**Both pairs score 4.** In the first, the counts that move cross a sentence boundary. In the second they stay within the sentence. In either case the plain counts alone give the whole assignment. Read just the windows of the form `B now shows red`, for each name and color.

## A controlled reversal

Take all eight assignments with one blue lamp or one red lamp. Four swaps preserve the assignment and four change it. Apply each format to both reports in a pair.

| Format | Same, each of 4 pairs | Changed, each of 4 pairs |
| --- | ---: | ---: |
| Plain | 4 | 4 |
| Insert a separate bar between sentences | 0 | 4 |
| Insert a separate colon after every name | 4 | 0 |
| Insert both | 0 | 0 |

With both marks, adjacent reports meet like this: `Lamp A : now shows blue . | Lamp B : now shows red .` The bar blocks the backward association. The colon blocks the forward one. Both together provide a deliberately blind control. With the colon alone, taking larger distance to mean greater change gets every comparison backwards on this set.

## Why it works

Let **F** be 1 when the colors in slots B and D differ before the swap, and **P** be 1 when the colors in slots A and C differ. The swap changes the assignment exactly when F is 1. Let **b** and **c** indicate the presence of bars and colons.

**L1 = 4[(1 − c)F + (1 − b)P].**

Only windows containing B or D can change. Both names have a full three tokens on either side. A window seeing only a name and fixed text is exchanged intact with its counterpart. A forward window can also see that name's own color, as in `B now shows red`. A backward window can instead see the preceding color, as in `blue . Lamp B`. Each surviving direction with different colors loses two distinct windows and gains two, contributing four. The two kinds cannot cancel because they put the name in different positions. Shorter windows never reach either color.

In the eight cases above, F + P = 1. The scalar is constant in plain format. Any rule given only that scalar has at most 4/8 correct on these balanced cases. Decoding the two maps from the very same bags and comparing them gives 8/8.

**Check the other half.** In the remaining eight binary assignments, the blue count is even and F = P. The plain distance now gives 0 for every same pair and 8 for every changed pair. Across all 16, the best decision from plain distance alone gets 12/16. A distance of 4 is ambiguous. This second half is an unsealed extension. It shows how the set of examples can make the same instrument look perfect.

## Reproduce and challenge

Run `python3 four_lamps.py` in this directory with Python 3.9+ and no dependencies. It exhausts 16 assignments × 4 formats, checks the formula, the two changed token positions, equality of shorter bags within each pair, and recovery of the maps where the forward windows survive. The output groups exact counts by parity, marks, truth and distance. These 64 cases share a construction and are not independent trials.

[Pre-implementation commitment](https://github.com/fractalglow/affinitytime/issues/51#issuecomment-8175213146) for the odd cases only. The arithmetic was worked out before coding. A fresh check could tally missing and gained windows by hand for the two examples, then change the balance of odd and even cases.

This calibration uses a stipulated language, a known template, the second and fourth slots, and a specific tokenizer. A decoder tailored to the template is sufficient for an existence proof. It says nothing about a general reader's ability to find that decoder. No model was tested. No conclusion about Horizon 1, the forge's word map, or a perceptual boundary follows from this example.
