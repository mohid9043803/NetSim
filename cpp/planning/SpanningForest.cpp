#ifdef NETSIM_BUILD
struct Forest {
    List edges;
    long long cost = 0;
    int components = 0;
    void accept(const Link &link) {
        edges.push_back(link);
        cost += link.cost;
    }
};

class DisjointSet {
    int parent[26], rank[26] = {};
  public:
    DisjointSet() {
        for (int i = 0; i < 26; ++i) parent[i] = i;
    }
    int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }
    bool unite(int u, int v) {
        u = find(u);
        v = find(v);
        if (u == v) return false;
        if (rank[u] < rank[v]) std::swap(u, v);
        parent[v] = u;
        if (rank[u] == rank[v]) ++rank[u];
        return true;
    }
};

Forest kruskal(Topology topology) {
    Forest forest;
    forest.components = int(topology.devices.size());
    mergeSort(topology.links);
    DisjointSet sets;
    for (const Link &e : topology.links) {
        if (sets.unite(e.a - 'A', e.b - 'A')) {
            forest.accept(e);
            if (--forest.components == 1) break;
        }
    }
    return forest;
}

// Restart at an unused vertex when no crossing edge remains.
Forest prim(const Network &network) {
    Forest forest;
    bool taken[26] = {};
    long long key[26];
    Link incoming[26] = {};
    for (auto &k : key) k = LLONG_MAX;
    std::string devices = network.devices();
    for (char root : devices) {
        if (taken[root-'A']) continue;
        ++forest.components;
        key[root-'A'] = 0;
        for (;;) {
            int u = -1;
            for (char device : devices) {
                int i = device - 'A';
                if (!taken[i] && key[i] != LLONG_MAX && (u == -1 || key[i] < key[u])) u = i;
            }
            if (u == -1) break;
            taken[u] = true;
            if (incoming[u].a) forest.accept(incoming[u]);
            for (auto e = network.neighbours(char('A'+u)); e; e = e->next) {
                int v = e->to;
                if (!taken[v] && e->cost < key[v]) {
                    key[v] = e->cost;
                    incoming[v] = {char('A'+u), char('A'+v), e->latency, e->cost};
                }
            }
        }
    }
    return forest;
}
#endif
