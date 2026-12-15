#ifdef NETSIM_BUILD
bool Network::connect(char a, char b, int latency, int cost) {
    if (!has(a) || !has(b) || a == b || latency < 0 || cost < 0)
        return false;
    int u = index(a), v = index(b);
    for (Edge *e = head[u]; e; e = e->next)
        if (e->to == v)
            return false;
    // A physical link is bidirectional. Each endpoint lists the other.
    head[u] = new Edge{v, latency, cost, head[u]};
    head[v] = new Edge{u, latency, cost, head[v]};
    links.push_back({a, b, latency, cost});
    return true;
}

void Network::eraseOneWay(int from, int to) {
    Edge *previous = nullptr;
    Edge *current = head[from];
    while (current && current->to != to) {
        previous = current;
        current = current->next;
    }
    if (!current)
        return;
    if (previous)
        previous->next = current->next;
    else
        head[from] = current->next;
    delete current;
}

bool Network::disconnect(char a, char b) {
    if (!has(a) || !has(b))
        return false;
    int u = index(a), v = index(b);
    for (Edge *e = head[u]; e; e = e->next) {
        if (e->to == v) {
            for (auto it = links.begin(); it != links.end(); ++it) {
                if ((it->a == a && it->b == b) || (it->b == a && it->a == b)) {
                    links.erase(it);
                    break;
                }
            }
            eraseOneWay(u, v);
            eraseOneWay(v, u);
            return true;
        }
    }
    return false;
}

const Network::Edge *Network::neighbours(char id) const {
    int i = ids.lookup(id);
    return i < 0 ? nullptr : head[i];
}

#endif
