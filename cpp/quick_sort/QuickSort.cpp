#ifdef NETSIM_BUILD
static void quickRange(List &a, int l, int r) {
    if (l >= r)
        return;
    int m = partitionRange(a, l, r, false);
    quickRange(a, l, m - 1);
    quickRange(a, m + 1, r);
}
void quickSort(List &a) { quickRange(a, 0, int(a.size()) - 1); }

#endif
