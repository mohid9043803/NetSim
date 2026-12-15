#ifdef NETSIM_BUILD
// Two snapshot stacks keep complete device deletions reversible.
class History {
    struct Item {
        Topology data;
        Item *next;
    };
    Item *past = nullptr, *future = nullptr;
    static void clear(Item *&p) {
        while (p) {
            auto old = p;
            p = p->next;
            delete old;
        }
    }
    static bool move(Network &n, Item *&from, Item *&to) {
        if (!from)
            return false;
        to = new Item{n.snapshot(), to};
        n.restore(from->data);
        auto old = from;
        from = from->next;
        delete old;
        return true;
    }

  public:
    History() = default;
    History(const History &) = delete;
    History &operator=(const History &) = delete;
    ~History() {
        clear(past);
        clear(future);
    }
    void record(const Topology &before) {
        past = new Item{before, past};
        clear(future);
    }
    bool undo(Network &n) { return move(n, past, future); }
    bool redo(Network &n) { return move(n, future, past); }
};

#endif
