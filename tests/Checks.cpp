// Compile this translation unit alone with a C++17 compiler.
#include "../cpp/Core.cpp"
#include <algorithm>
#include <iostream>
#include <random>
int main() {
    Network n;
    History h;
    n.demo();
    assert(n.fewestHops('A', 'E') == "ABE");
    assert(n.latency("ABE") == 13 && n.reachable('A') == "ACDEB");
    assert(!n.connect('A', 'A', 1, 1) && !n.connect('B', 'A', 2, 4));
    h.record(n.snapshot());
    assert(n.disconnect('E', 'B') && n.fewestHops('A', 'E') == "ACDE");
    assert(h.undo(n) && n.latency("ABE") == 13);
    assert(h.redo(n) && n.latency("ABE") == -1);
    assert(n.add('L') && n.add('W') && n.remove('L') && n.has('A') &&
           n.has('W'));
    assert(n.fewestHops('A', 'W').empty() && n.fewestHops('W', 'W') == "W");
    std::mt19937 rng(18);
    for (int trial = 0; trial < 100; trial++) {
        n.restore({});
        int size = 1 + rng() % 26;
        int d[26][26]{};
        for (int i = 0; i < size; i++) {
            n.add('A' + i);
            for (int j = 0; j < i; j++) {
                bool linked = rng() % 3 == 0;
                if (linked)
                    n.connect('A' + i, 'A' + j, rng() % 10, rng() % 10);
                d[i][j] = d[j][i] = linked ? 1 : 100;
            }
        }
        for (int k = 0; k < size; k++)
            for (int i = 0; i < size; i++)
                for (int j = 0; j < size; j++)
                    d[i][j] = std::min(d[i][j], d[i][k] + d[k][j]);
        for (int i = 0; i < size; i++) {
            auto dfs = n.reachable('A' + i);
            for (int j = 0; j < size; j++) {
                auto path = n.fewestHops('A' + i, 'A' + j);
                assert((dfs.find('A' + j) != std::string::npos) ==
                       (d[i][j] < 100));
                if (d[i][j] == 100)
                    assert(path.empty());
                else
                    assert(int(path.size()) == 1 + d[i][j] &&
                           n.latency(path) >= 0);
            }
        }
        auto x = n.snapshot().links, y = x, z = x;
        mergeSort(x);
        quickSort(y);
        std::sort(z.begin(), z.end(),
                  [](Link a, Link b) { return a.latency < b.latency; });
        for (int i = 0; i < int(z.size()); i++) {
            assert(x[i].cost == y[i].cost &&
                   (i == 0 || x[i - 1].cost <= x[i].cost));
            assert(kthLatency(x, i + 1).latency == z[i].latency);
        }
    }
    std::cout << "Demo, editing and 100 random graphs passed.\n";
}
