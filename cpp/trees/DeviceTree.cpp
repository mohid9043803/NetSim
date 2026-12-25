#ifdef NETSIM_BUILD
// An index into nodes is the device letter minus 'A'. A missing child is -1.
// Each experiment replays a unique insertion order for the current devices.
class DeviceTree {
  public:
    enum Kind { BST, AVL, RedBlack };
    struct Node {
        int left = -1, right = -1, height = 1;
        bool red = false, present = false;
    };
    Node nodes[26];
    int root = -1, rotations = 0, comparisons = 0;
    explicit DeviceTree(Kind type) : kind(type) {}
    int height(int i) const { return i < 0 ? 0 : nodes[i].height; }
    bool red(int i) const { return i >= 0 && nodes[i].red; }
    bool insert(char c) {
        int i = c - 'A';
        if (i < 0 || i >= 26 || nodes[i].present) return false;
        root = put(root, i);
        nodes[root].red = false;
        return true;
    }
    std::string search(char c) const {
        std::string path;
        for (int i = root; i >= 0;) {
            path += char(i+'A');
            if (c == i+'A') break;
            i = c < i+'A' ? nodes[i].left : nodes[i].right;
        }
        return path;
    }

  private:
    Kind kind;
    void update(int x) {
        nodes[x].height = 1 + std::max(height(nodes[x].left), height(nodes[x].right));
    }
    // A rotation preserves in-order traversal. Red-black links inherit colors.
    int rotate(int x, bool left) {
        ++rotations;
        int y = left ? nodes[x].right : nodes[x].left;
        if (left) {
            nodes[x].right = nodes[y].left;
            nodes[y].left = x;
        } else {
            nodes[x].left = nodes[y].right;
            nodes[y].right = x;
        }
        if (kind == RedBlack) {
            nodes[y].red = nodes[x].red;
            nodes[x].red = true;
        }
        update(x);
        update(y);
        return y;
    }
    int balance(int x) const {
        return height(nodes[x].left) - height(nodes[x].right);
    }
    int put(int x, int i) {
        if (x < 0) {
            nodes[i].present = true;
            nodes[i].red = kind == RedBlack;
            return i;
        }
        ++comparisons;
        if (i < x) nodes[x].left = put(nodes[x].left, i);
        else nodes[x].right = put(nodes[x].right, i);
        if (kind == AVL) {
            if (balance(x) > 1) {
                if (balance(nodes[x].left) < 0)
                    nodes[x].left = rotate(nodes[x].left, true);
                return rotate(x, false);
            }
            if (balance(x) < -1) {
                if (balance(nodes[x].right) > 0)
                    nodes[x].right = rotate(nodes[x].right, false);
                return rotate(x, true);
            }
        } else if (kind == RedBlack) {
            // Left-leaning red-black insertion: lean left, split a chain, split a 4-node.
            if (red(nodes[x].right) && !red(nodes[x].left)) x = rotate(x, true);
            if (red(nodes[x].left) && red(nodes[nodes[x].left].left)) x = rotate(x, false);
            if (red(nodes[x].left) && red(nodes[x].right)) {
                nodes[x].red = !nodes[x].red;
                nodes[nodes[x].left].red = false;
                nodes[nodes[x].right].red = false;
            }
        }
        update(x);
        return x;
    }
};
#endif
