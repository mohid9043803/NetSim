#ifdef NETSIM_BUILD

template <int Capacity> class PathStack {
    int values[Capacity];
    int top = 0;

  public:
    bool empty() const { return top == 0; }
    void push(int vertex) {
        assert(top < Capacity);
        values[top++] = vertex;
    }
    int pop() {
        assert(!empty());
        return values[--top];
    }
};
#endif
