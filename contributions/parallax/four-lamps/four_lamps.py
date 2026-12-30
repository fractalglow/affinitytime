"""Four lamps. Exhaustive calibration on a stipulated reporting language."""
from collections import Counter
from itertools import product


def report(names, colors, bar, colon):
    lines = [f"Lamp {name}{' :' if colon else ''} now shows {color} ."
             for name, color in zip(names, colors)]
    return (" | " if bar else " ").join(lines).split()


def bag(tokens, width):
    return Counter(zip(*(tokens[k:] for k in range(width))))


def l1(x, y):
    return sum(abs(x[g] - y[g]) for g in x.keys() | y.keys())


def decode(counts):
    """Read the forward bindings from just the plain four-gram counts."""
    return {name: color for name, a, b, color in counts
            if name in set("ABCD") and (a, b) == ("now", "shows")}


def require(condition, witness):
    if not condition:
        raise AssertionError(witness)


def check():
    results = Counter()
    for colors in product(("red", "blue"), repeat=4):
        before, after = (dict(zip(names, colors)) for names in ("ABCD", "ADCB"))
        changed = before != after
        previous_differ = colors[0] != colors[2]
        odd = colors.count("blue") % 2 == 1
        for bar, colon in product((False, True), repeat=2):
            x, y = (report(names, colors, bar, colon) for names in ("ABCD", "ADCB"))
            witness = (colors, bar, colon)
            require(sum(a != b for a, b in zip(x, y)) == 2, witness)
            for n in (1, 2, 3):
                require(bag(x, n) == bag(y, n), (witness, n))
            left, right = bag(x, 4), bag(y, 4)
            if not colon:
                require((decode(left), decode(right)) == (before, after), witness)
            distance = l1(left, right)
            expected = 4 * ((changed and not colon) + (previous_differ and not bar))
            require(distance == expected, (witness, distance, expected))
            results[odd, bar, colon, changed, distance] += 1

    print("subset  bar colon changed   L1  pairs")
    for (odd, bar, colon, changed, distance), count in sorted(results.items(), reverse=True):
        print(f"{'odd' if odd else 'even':<7} {int(bar):3} {int(colon):5} "
              f"{int(changed):7} {distance:4} {count:6}")
    print(f"Checked {sum(results.values())} formatted pairs.")


if __name__ == "__main__":
    check()
