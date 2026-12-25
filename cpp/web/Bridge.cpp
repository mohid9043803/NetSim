#include "../Core.cpp"
// Values cross the JavaScript boundary as integers or null-terminated ASCII.
static Network graph;
static History edits;
static Topology current;
static List results;
static std::string text;
static Network *draft = nullptr;
#define API(name) extern "C" __attribute__((export_name(#name)))
API(edit) int edit(int action, int a, int b, int ms, int cost) {
    if (action == 6)
        return edits.undo(graph);
    if (action == 7)
        return edits.redo(graph);
    auto before = graph.snapshot();
    bool ok = false;
    switch (action) {
    case 0:
        graph.demo();
        ok = true;
        break;
    case 1:
        ok = graph.add(a);
        break;
    case 2:
        ok = graph.remove(a);
        break;
    case 3:
        ok = graph.connect(a, b, ms, cost);
        break;
    case 4:
        ok = graph.disconnect(a, b);
        break;
    case 5:
        graph.restore({});
        ok = true;
        break;
    case 8:
        if (draft) {
            graph.restore(draft->snapshot());
            delete draft;
            draft = nullptr;
            ok = true;
        }
        break;
    case 10:
        // Layout and location names live in the paired browser history.
        ok = true;
        break;
    case 9:
        if (ms >= 0 && cost >= 0 && graph.disconnect(a, b)) {
            ok = graph.connect(a, b, ms, cost);
            if (!ok) graph.restore(before);
        }
        break;
    }
    if (ok)
        edits.record(before);
    return ok;
}
// Build imported files separately so invalid input cannot erase the active graph.
API(stage) int stage(int op, int a, int b, int ms, int cost) {
    if (!op) {
        delete draft;
        draft = new Network;
        return 1;
    }
    return draft && (op == 1 ? draft->add(a) : draft->connect(a, b, ms, cost));
}
API(snapshot) const char *snapshot() {
    current = graph.snapshot();
    results = current.links;
    return current.devices.c_str();
}
API(analyze) int analyze(int type, int k) {
    results = graph.snapshot().links;
    if (type == 1)
        mergeSort(results);
    if (type == 2)
        quickSort(results);
    if (type == 3) {
        if (k < 1 || k > int(results.size()))
            return 0;
        results = {kthLatency(results, k)};
    }
    return int(results.size());
}
API(field) int field(int i, int col) {
    auto e = results.at(i);
    return col == 0 ? e.a : col == 1 ? e.b : col == 2 ? e.latency : e.cost;
}
API(traverse) const char *traverse(int op, int a, int b) {
    if (op == 0)
        text = graph.fewestHops(a, b);
    if (op == 1)
        text = graph.reachable(a);
    if (op == 2) {
        text.clear();
        for (auto p = graph.neighbours(a); p; p = p->next)
            text += char('A' + p->to);
    }
    return text.c_str();
}
API(delay) double delay() { return graph.latency(text); }
API(hashChain) const char *hashChain(int i) {
    text = graph.bucketKeys(i);
    return text.c_str();
}

static Trace steps;
static Network scenario;
static bool testing = false;
API(outage) int outage(int a, int b) {
    testing = false;
    if (!a || !b) return 0;
    scenario.restore(graph.snapshot());
    testing = scenario.disconnect(a,b);
    return testing;
}
API(route) const char *route(int method, int a, int b, int trace) {
    steps.clear();
    Trace *log = trace ? &steps : nullptr;
    const Network &net = testing ? scenario : graph;
    switch (method) {
    case 0: text = net.fewestHops(a, b, log); break;
    case 1: text = net.reachable(a, log); break;
    case 2: case 3: text = net.shortest(a, b, method == 3, log); break;
    default: text.clear();
    }
    return text.c_str();
}
API(frameCount) int frameCount() { return int(steps.size()); }
API(frame) double frame(int i, int field) {
    if (i < 0 || i >= int(steps.size())) return -1;
    const Frame &f = steps[i];
    if (field == 0) return f.vertex;
    if (field == 1) return f.parent;
    if (field == 2) return double(f.distance);
    if (field >= 4 && field-4 < int(f.priorities.size())) return double(f.priorities[field-4]);
    return reinterpret_cast<std::size_t>(f.frontier.c_str());
}
API(critical) int critical() {
    Critical scan(graph);
    results = std::move(scan.bridges);
    text = std::move(scan.devices);
    return int(results.size());
}
API(cutDevices) const char *cutDevices() { return text.c_str(); }
static Forest plan;
API(spanning) int spanning(int kruskalMode) {
    plan = kruskalMode ? kruskal(graph.snapshot()) : prim(graph);
    results = plan.edges;
    return int(results.size());
}
API(components) int components() { return plan.components; }
API(totalCost) double totalCost() { return double(plan.cost); }

static DeviceTree tree(DeviceTree::BST);
API(treeReset) void treeReset(int kind) {
    tree = DeviceTree(kind == 1 ? DeviceTree::AVL :
                      kind == 2 ? DeviceTree::RedBlack : DeviceTree::BST);
}
API(insertKey) int insertKey(int id) { return graph.has(id) && tree.insert(id); }
API(treeSearch) const char *treeSearch(int id) {
    text = tree.search(id);
    return text.c_str();
}
API(treeInfo) int treeInfo(int i, int col) {
    if (i == -1) {
        if (col == 0) return tree.root;
        if (col == 1) return tree.height(tree.root);
        return col == 2 ? tree.rotations : tree.comparisons;
    }
    if (i < 0 || i >= 26 || !tree.nodes[i].present) return -1;
    const auto &node = tree.nodes[i];
    if (col == 0) return node.left;
    if (col == 1) return node.right;
    return col == 2 ? node.red : node.height;
}
static std::vector<PacketTick> ticks;
API(packetRun) int packetRun(int count, int burst, int capacity) {
    ticks = simulate(count, burst, capacity);
    return int(ticks.size());
}
API(packetField) int packetField(int i, int col) {
    if (i < 0 || i >= int(ticks.size())) return -1;
    const auto &t = ticks[i];
    switch (col) {
    case 0: return t.sent;
    case 1: return t.dropped;
    case 2: return t.wait;
    case 3: return t.queue.head();
    case 4: return t.queue.tail();
    case 5: return t.queue.size();
    default: return col >= 6 && col < 18 ? t.queue.slot(col-6) : -1;
    }
}

#include "Runtime.cpp"
