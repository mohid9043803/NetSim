#ifdef NETSIM_BUILD
void Network::visit(int u, bool seen[], std::string &order) const {
    seen[u] = true;
    order += char('A' + u);
    for (Edge *e = head[u]; e; e = e->next)
        if (!seen[e->to])
            visit(e->to, seen, order);
}

std::string Network::reachable(char start) const {
    bool seen[N] = {};
    std::string order;
    if (has(start))
        visit(index(start), seen, order);
    return order;
}

#endif
