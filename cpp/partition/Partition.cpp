#ifdef NETSIM_BUILD
static int partitionRange(List &a, int l, int r, bool latency) {
    auto weight = [latency](const Link &x) { return latency ? x.latency : x.cost; };
    std::swap(a[(l + r) / 2], a[r]);
    int pivot = weight(a[r]), i = l;
    for (int j = l; j < r; ++j)
        if (weight(a[j]) < pivot)
            std::swap(a[i++], a[j]);
    std::swap(a[i], a[r]);
    return i;
}

#endif
