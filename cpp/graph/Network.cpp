#ifdef NETSIM_BUILD
#include <string>
#include <vector>
struct Link {
    char a, b;
    int latency, cost;
};
struct Topology {
    std::string devices;
    std::vector<Link> links;
};

// A frame follows a dequeue, a DFS entry or a minimum extraction.
struct Frame {
    int vertex, parent;
    long long distance;
    std::string frontier;
    std::vector<long long> priorities = {};
};
using Trace = std::vector<Frame>;

// The first build uses single-letter device IDs, A through Z.
class Network {
    static constexpr int N = 26;

  public:
    struct Edge {
        int to, latency, cost;
        Edge *next;
    };

  private:
    DeviceHash ids;
    std::vector<Link> links;
    Edge *head[N] = {};
    bool active[N] = {};
    static int index(char id);
    void eraseOneWay(int from, int to);
    void visit(int u, bool seen[], std::string &order, Trace *log, std::string &stack) const;

  public:
    Network() = default;
    const Edge *neighbours(char id) const;
    std::string devices() const;
    Topology snapshot() const;
    void restore(const Topology &state);
    void demo();
    long long latency(const std::string &path, bool useCost = false) const;
    Network(const Network &) = delete;
    Network &operator=(const Network &) = delete;
    ~Network();
    bool has(char id) const;
    std::string bucketKeys(int i) const { return ids.keys(i); }
    bool add(char id);
    bool remove(char id);
    bool connect(char a, char b, int latency, int cost);
    bool disconnect(char a, char b);
    std::string fewestHops(char start, char end, Trace *log = nullptr) const;
    std::string reachable(char start, Trace *log = nullptr) const;
    std::string shortest(char start, char end, bool useCost, Trace *log = nullptr) const;
};

int Network::index(char id) { return id >= 'A' && id <= 'Z' ? id - 'A' : -1; }

bool Network::has(char id) const { return ids.lookup(id) >= 0; }

bool Network::add(char id) {
    if (!ids.put(id))
        return false;
    active[index(id)] = true;
    return true;
}

bool Network::remove(char id) {
    if (!has(id))
        return false;
    int i = index(id);
    while (head[i])
        disconnect(id, char('A' + head[i]->to));
    ids.erase(id);
    active[i] = false;
    return true;
}

Network::~Network() {
    for (int i = 0; i < N; ++i) {
        while (head[i]) {
            Edge *old = head[i];
            head[i] = old->next;
            delete old;
        }
    }
}
std::string Network::devices() const {
    std::string names;
    for (int i = 0; i < N; ++i)
        if (active[i])
            names += char('A' + i);
    return names;
}
Topology Network::snapshot() const { return {devices(), links}; }
void Network::restore(const Topology &state) {
    for (char id : devices())
        remove(id);
    for (char id : state.devices)
        add(id);
    for (auto e : state.links)
        connect(e.a, e.b, e.latency, e.cost);
}
void Network::demo() {
    restore({"ABCDE",
             {{'A', 'B', 4, 1},
              {'A', 'C', 1, 7},
              {'B', 'C', 1, 2},
              {'B', 'D', 3, 5},
              {'C', 'D', 8, 3},
              {'D', 'E', 2, 1},
              {'B', 'E', 9, 9}}});
}
long long Network::latency(const std::string &path, bool useCost) const {
    if (path.empty() || !has(path[0]))
        return -1;
    long long total = 0;
    for (size_t i = 1; i < path.size(); ++i) {
        auto e = neighbours(path[i - 1]);
        while (e && e->to != path[i] - 'A')
            e = e->next;
        if (!e)
            return -1;
        total += useCost ? e->cost : e->latency;
    }
    return total;
}

#endif
