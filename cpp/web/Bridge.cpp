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

#include "Runtime.cpp"
