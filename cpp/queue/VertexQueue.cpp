#ifdef NETSIM_BUILD

// Each vertex is enqueued at most once per search.
template <int Capacity> class VertexQueue {
    int values[Capacity];
    int front = 0, rear = 0;

  public:
    bool empty() const { return front == rear; }
    void enqueue(int v) {
        assert(rear < Capacity);
        values[rear++] = v;
    }
    int dequeue() {
        assert(!empty());
        return values[front++];
    }
};
#endif
