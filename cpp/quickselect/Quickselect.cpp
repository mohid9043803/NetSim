#ifdef NETSIM_BUILD
Link kthLatency(List a, int k) {
    if (k < 1 || k > int(a.size()))
        return Link{0, 0, -1, -1};
    int l = 0, r = int(a.size()) - 1;
    while (l < r) {
        int m = partitionRange(a, l, r, true);
        if (m == k - 1)
            return a[m];
        if (m < k - 1)
            l = m + 1;
        else
            r = m - 1;
    }
    return a[l];
}

#endif
