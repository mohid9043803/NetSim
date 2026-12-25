#ifdef NETSIM_BUILD
// Separate chaining. A small bucket count makes collisions easy to demonstrate.
class DeviceHash {
    struct Entry {
        char key;
        int value;
        Entry *next;
    };
    Entry *buckets[11] = {};

  public:
    DeviceHash() = default;
    DeviceHash(const DeviceHash &) = delete;
    DeviceHash &operator=(const DeviceHash &) = delete;
    ~DeviceHash();
    int lookup(char id) const;
    bool put(char id);
    void erase(char id);
    std::string keys(int i) const {
        std::string chain;
        if (i >= 0 && i < 11)
            for (Entry *e = buckets[i]; e; e = e->next) chain += e->key;
        return chain;
    }
};

static unsigned bucket(char id) { return static_cast<unsigned char>(id) % 11; }
int DeviceHash::lookup(char id) const {
    for (Entry *e = buckets[bucket(id)]; e; e = e->next)
        if (e->key == id)
            return e->value;
    return -1;
}
bool DeviceHash::put(char id) {
    if (id < 'A' || id > 'Z' || lookup(id) >= 0)
        return false;
    auto &first = buckets[bucket(id)];
    first = new Entry{id, id - 'A', first};
    return true;
}
void DeviceHash::erase(char id) {
    Entry **link = &buckets[bucket(id)];
    while (*link && (*link)->key != id)
        link = &(*link)->next;
    if (*link) {
        Entry *old = *link;
        *link = old->next;
        delete old;
    }
}
DeviceHash::~DeviceHash() {
    for (auto &first : buckets)
        while (first)
            erase(first->key);
}

#endif
