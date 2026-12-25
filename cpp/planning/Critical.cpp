#ifdef NETSIM_BUILD
// Low-link DFS for a simple undirected graph. A child without a back edge
// to its parent or an ancestor identifies a bridge.
class Critical {
    int entered[26] = {}, low[26] = {}, clock = 0;
    bool cut[26] = {};
    void visit(const Network &n, int u, int parent) {
        entered[u] = low[u] = ++clock;
        int children = 0;
        for (auto e = n.neighbours(char('A'+u)); e; e = e->next) {
            int v = e->to;
            if (v == parent) continue;
            if (entered[v]) {
                low[u] = std::min(low[u], entered[v]);
                continue;
            }
            ++children;
            visit(n, v, u);
            low[u] = std::min(low[u], low[v]);
            if (low[v] > entered[u])
                bridges.push_back({char('A'+u), char('A'+v), e->latency, e->cost});
            if (parent != -1 && low[v] >= entered[u]) cut[u] = true;
        }
        if (parent == -1 && children > 1) cut[u] = true;
    }
  public:
    List bridges;
    std::string devices;
    explicit Critical(const Network &n) {
        const auto ids = n.devices();
        for (char c : ids)
            if (!entered[c-'A']) visit(n, c-'A', -1);
        for (char c : ids)
            if (cut[c-'A']) devices += c;
    }
};
#endif
