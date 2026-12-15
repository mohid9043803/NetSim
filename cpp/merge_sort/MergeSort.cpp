#ifdef NETSIM_BUILD
static void mergeRange(List &a, List &tmp, int l, int r) {
    if (r - l < 2)
        return;
    int mid = (l + r) / 2;
    mergeRange(a, tmp, l, mid);
    mergeRange(a, tmp, mid, r);
    int i = l, j = mid;
    for (int k = l; k < r; ++k) {
        if (i < mid && (j == r || a[i].cost <= a[j].cost))
            tmp[k] = a[i++];
        else
            tmp[k] = a[j++];
    }
    for (int k = l; k < r; ++k)
        a[k] = tmp[k];
}
void mergeSort(List &a) {
    List tmp(a.size());
    mergeRange(a, tmp, 0, int(a.size()));
}

#endif
