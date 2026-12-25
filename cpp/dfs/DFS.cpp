#ifdef NETSIM_BUILD
void Network::visit(int u, bool seen[], std::string &order, Trace *log, std::string &stack) const {
    seen[u] = true;
    int parent = stack.empty() ? -1 : stack.back() - 'A';
    stack += char('A' + u);
    if (log) log->push_back({u, parent, int(stack.size()) - 1, stack});
    order += char('A' + u);
    for (Edge *e = head[u]; e; e = e->next)
        if (!seen[e->to])
            visit(e->to, seen, order, log, stack);
    stack.pop_back();
}

std::string Network::reachable(char start, Trace *log) const {
    if (log) log->clear();
    bool seen[N] = {};
    std::string order, stack;
    if (has(start))
        visit(index(start), seen, order, log, stack);
    return order;
}

#endif
