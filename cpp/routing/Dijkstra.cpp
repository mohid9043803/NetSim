#ifdef NETSIM_BUILD
// position[] gives O(log V) decrease-key without stale heap entries.
class MinHeap {
    int data[26], position[26], count = 0;
    const long long *dist;
    const int *hops;

    bool before(int a, int b) const {
        if (dist[a] != dist[b]) return dist[a] < dist[b];
        if (hops[a] != hops[b]) return hops[a] < hops[b];
        return a < b;
    }
    void exchange(int i, int j) {
        std::swap(data[i], data[j]);
        position[data[i]] = i;
        position[data[j]] = j;
    }
  public:
    MinHeap(const long long *d, const int *h) : dist(d), hops(h) {
        for (int &i : position) i = -1;
    }
    bool empty() const { return !count; }
    void decrease(int u) {
        if (position[u] < 0) {
            position[u] = count;
            data[count++] = u;
        }
        int i = position[u];
        while (i && before(data[i], data[(i-1)/2])) {
            exchange(i, (i-1)/2);
            i = (i-1)/2;
        }
    }
    int pop() {
        assert(count);
        int u = data[0];
        exchange(0, --count);
        position[u] = -1;
        int i = 0;
        while (2*i + 1 < count) {
            int j = 2*i + 1;
            if (j+1 < count && before(data[j+1], data[j])) ++j;
            if (!before(data[j], data[i])) break;
            exchange(i, j);
            i = j;
        }
        return u;
    }
    std::string contents() const {
        std::string result;
        for (int i = 0; i < count; ++i) result += char('A' + data[i]);
        return result;
    }
};

std::string Network::shortest(char start, char end, bool useCost, Trace *log) const {
    if (log) log->clear();
    if (!has(start) || !has(end)) return "";
    long long dist[N];
    int parent[N], hops[N] = {};
    bool settled[N] = {};
    for (int i = 0; i < N; ++i) {
        dist[i] = LLONG_MAX;
        parent[i] = -1;
    }
    int s = index(start), t = index(end);
    dist[s] = 0;
    MinHeap heap(dist, hops);
    heap.decrease(s);
    while (!heap.empty()) {
        int u = heap.pop();
        settled[u] = true;
        for (Edge *e = u == t ? nullptr : head[u]; e; e = e->next) {
            int v = e->to;
            if (settled[v]) continue;
            long long d = dist[u] + (useCost ? e->cost : e->latency);
            if (d < dist[v] || (d == dist[v] && hops[u]+1 < hops[v])) {
                dist[v] = d;
                hops[v] = hops[u] + 1;
                parent[v] = u;
                heap.decrease(v);
            }
        }
        if (log) {
            log->push_back({u, parent[u], dist[u], heap.contents()});
            auto &frame = log->back();
            for (char c : frame.frontier) frame.priorities.push_back(dist[c-'A']);
        }
        if (u == t) break;
    }
    if (!settled[t]) return "";
    std::string result;
    for (int v = t; v != -1; v = parent[v]) result += char('A' + v);
    std::reverse(result.begin(), result.end());
    return result;
}
#endif
