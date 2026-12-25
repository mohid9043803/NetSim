// Compile this translation unit alone with a C++17 compiler.
#include "../cpp/Core.cpp"
#include <algorithm>
#include <iostream>
#include <random>

// Check strict order, exact stored heights, AVL balance, red links and black depth.
int validate(const DeviceTree &t, int i, int lo, int hi, int kind, int &count) {
    if (i == -1) return 1;
    assert(i > lo && i < hi && t.nodes[i].present);
    ++count;
    int l = t.nodes[i].left, r = t.nodes[i].right;
    int left = validate(t, l, lo, i, kind, count);
    int right = validate(t, r, i, hi, kind, count);
    assert(t.height(i) == 1 + std::max(t.height(l), t.height(r)));
    if (kind == 1) assert(std::abs(t.height(l)-t.height(r)) <= 1);
    if (kind == 2) {
        assert(left == right && !t.red(r));
        if (t.red(i)) assert(!t.red(l));
    }
    return left + !t.red(i);
}

void checkTrees(const std::string &keys) {
    for (int kind = 0; kind < 3; ++kind) {
        DeviceTree t{DeviceTree::Kind(kind)};
        int inserted = 0;
        for (char c : keys) {
            assert(t.insert(c) && !t.insert(c) && !t.red(t.root));
            int count = 0;
            validate(t, t.root, -1, 26, kind, count);
            assert(count == ++inserted && t.search(c).back() == c);
        }
        for (char c : keys) assert(t.search(c).back() == c);
    }
    DeviceTree t(DeviceTree::AVL);
    assert(!t.insert('a'));
}

void checkBuffer() {
    CircularQueue q(3);
    assert(q.dequeue() == 0 && q.enqueue(1) && q.enqueue(2) && q.enqueue(3));
    assert(!q.enqueue(4) && q.dequeue() == 1 && q.enqueue(4));
    assert(q.dequeue() == 2 && q.dequeue() == 3 && q.dequeue() == 4);
    assert(simulate(1, 1, 0).empty());
    for (int size = 1; size <= 12; ++size)
        for (int burst = 1; burst <= 8; ++burst) {
            auto ticks = simulate(40, burst, size);
            int previous = 0;
            for (int i = 0; i < int(ticks.size()); ++i) {
                auto &t = ticks[i];
                assert(t.sent > previous && t.wait >= 0 && t.wait < size);
                assert(t.dropped + i + 1 + t.queue.size() == std::min(40,(i+1)*burst));
                previous = t.sent;
            }
            assert(ticks.back().dropped + int(ticks.size()) == 40);
        }
}

void checkWeights(const Network &n, int size, bool cost) {
    const long long inf = LLONG_MAX/4;
    long long d[26][26];
    for (int i=0; i<size; ++i)
        for (int j=0; j<size; ++j) d[i][j] = i==j ? 0 : inf;
    for (auto e : n.snapshot().links)
        d[e.a-'A'][e.b-'A'] = d[e.b-'A'][e.a-'A'] = cost ? e.cost : e.latency;
    for (int k=0; k<size; ++k)
        for (int i=0; i<size; ++i)
            for (int j=0; j<size; ++j) d[i][j] = std::min(d[i][j],d[i][k]+d[k][j]);
    for (int i=0; i<size; ++i) {
        for (int j=0; j<size; ++j) {
            auto path = n.shortest('A'+i, 'A'+j, cost);
            if (d[i][j] == inf) assert(path.empty());
            else assert(path.front() == 'A'+i && path.back() == 'A'+j &&
                        n.latency(path,cost) == d[i][j]);
        }
    }
}

int main() {
    Network n;
    History h;
    n.demo();
    Trace trace;
    assert(n.shortest('A','E',false,&trace) == "ACBDE" && trace.back().distance == 7);
    assert(n.shortest('A','E',true) == "ABDE");
    assert(prim(n).cost == 7 && kruskal(n.snapshot()).cost == 7);
    assert(n.fewestHops('A','E',&trace) == "ABE" && trace.front().frontier == "CB");
    assert(n.reachable('A',&trace) == "ACDEB" && trace.back().frontier == "ACDEB");
    Network large;
    large.restore({"ABC", {{'A','B',INT_MAX,INT_MAX},{'B','C',INT_MAX,INT_MAX}}});
    assert(prim(large).cost == 2LL * INT_MAX && large.latency(large.shortest('A','C',false)) == 2LL * INT_MAX);
    checkBuffer();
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
    std::string keys = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    checkTrees(keys);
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
        checkWeights(n, size, true);
        checkWeights(n, size, false);
        std::shuffle(keys.begin(), keys.end(), rng);
        checkTrees(keys);
        Forest a = prim(n), b = kruskal(n.snapshot());
        assert(a.cost == b.cost && a.components == b.components);
        for (auto forest : {a,b}) {
            assert(int(forest.edges.size()) == size - forest.components);
            Network candidate;
            candidate.restore({n.devices(), forest.edges});
            for (char device : n.devices())
                assert(candidate.reachable(device).size() == n.reachable(device).size());
        }
        Critical scan(n);
        Network remaining;
        for (auto e : n.snapshot().links) {
            remaining.restore(n.snapshot());
            assert(remaining.disconnect(e.a,e.b));
            bool bridge = remaining.fewestHops(e.a,e.b).empty();
            bool flagged = false;
            for (auto f : scan.bridges)
                if ((e.a == f.a && e.b == f.b) || (e.a == f.b && e.b == f.a))
                    flagged = true;
            assert(flagged == bridge);
        }
        for (char device : n.devices()) {
            remaining.restore(n.snapshot());
            assert(remaining.remove(device));
            assert((scan.devices.find(device) != std::string::npos) ==
                   (prim(remaining).components > a.components));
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
    std::cout << "Graph, routes, forests, trees, queue, edits and sorting passed on demo and randomized tests.\n";
}
