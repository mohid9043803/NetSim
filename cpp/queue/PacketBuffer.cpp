#ifdef NETSIM_BUILD
class CircularQueue {
    int buffer[12] = {};
    int first = 0, next = 0, length = 0, capacity;
  public:
    explicit CircularQueue(int n) : capacity(n) { assert(n >= 1 && n <= 12); }
    int head() const { return first; }
    int tail() const { return next; }
    int size() const { return length; }
    int slot(int i) const { return buffer[i]; }
    bool enqueue(int id) {
        if (length == capacity) return false;
        buffer[next] = id;
        next = (next + 1) % capacity;
        ++length;
        return true;
    }
    int dequeue() {
        if (!length) return 0;
        int id = buffer[first];
        buffer[first] = 0;
        first = (first + 1) % capacity;
        --length;
        return id;
    }
};

struct PacketTick {
    CircularQueue queue;
    int sent, dropped, wait;
};

// At each millisecond, accept a burst (drop tail on overflow) then
// transmit one packet. The separate network delay starts at transmission.
std::vector<PacketTick> simulate(int count, int burst, int capacity) {
    std::vector<PacketTick> ticks;
    if (count < 1 || count > 40 || burst < 1 || burst > 8 ||
        capacity < 1 || capacity > 12) return ticks;
    CircularQueue queue(capacity);
    int next = 1, lost = 0;
    while (next <= count || queue.size()) {
        for (int i = 0; i < burst && next <= count; ++i, ++next)
            if (!queue.enqueue(next)) ++lost;
        int packet = queue.dequeue();
        int wait = int(ticks.size()) - (packet - 1) / burst;
        ticks.push_back({queue, packet, lost, wait});
    }
    return ticks;
}
#endif
