#ifdef NETSIM_BUILD
std::string Network::fewestHops(char start, char end, Trace *log) const {
    if (log) log->clear();
    if (!has(start) || !has(end))
        return "";
    int s = index(start), t = index(end);
    int parent[N];
    int depth[N] = {};
    VertexQueue<N> queue;
    for (int &p : parent)
        p = -1;
    // Mark on insertion so each device enters the queue at most once.
    queue.enqueue(s);
    parent[s] = s;
    while (!queue.empty()) {
        int u = queue.dequeue();
        for (Edge *e = u == t ? nullptr : head[u]; e; e = e->next) {
            int v = e->to;
            if (parent[v] == -1) {
                parent[v] = u;
                depth[v] = depth[u] + 1;
                queue.enqueue(v);
            }
        }
        if (log) log->push_back({u, u == s ? -1 : parent[u], depth[u], queue.contents()});
        if (u == t) break;
    }
    if (parent[t] == -1)
        return "";
    // Follow parent links backwards, then pop the path in travel order.
    PathStack<N> stack;
    for (int v = t; v != s; v = parent[v])
        stack.push(v);
    std::string path(1, start);
    while (!stack.empty())
        path += char('A' + stack.pop());
    return path;
}

#endif
