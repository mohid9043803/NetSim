// Single translation unit. The modules use the declarations above them.
#define NETSIM_BUILD
#include <cassert>
#include <string>
#include <vector>
#include <utility>
#include <algorithm>
#include <climits>

#include "hash/DeviceHash.cpp"
#include "graph/Network.cpp"
using List = std::vector<Link>;
#include "adjacency/AdjacencyList.cpp"
#include "queue/VertexQueue.cpp"
#include "stack/PathStack.cpp"
#include "bfs/BFS.cpp"
#include "dfs/DFS.cpp"
#include "history/UndoRedo.cpp"
#include "merge_sort/MergeSort.cpp"
#include "partition/Partition.cpp"
#include "quick_sort/QuickSort.cpp"
#include "quickselect/Quickselect.cpp"
#include "routing/Dijkstra.cpp"
#include "planning/SpanningForest.cpp"
#include "planning/Critical.cpp"
#include "trees/DeviceTree.cpp"
#include "queue/PacketBuffer.cpp"
