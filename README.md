# NetSim | Campus network laboratory

Open **[index.html](index.html)** in a modern browser. It contains the C++ WebAssembly engine, scripts and styles and works offline. For development open [web/index.html](web/index.html) alongside its sibling folders. The [project report](output/pdf/NetSim-Project-Report.pdf) describes the algorithms, assumptions, experiments and limitations.

NetSim models a small, undirected network. Each device has a unique A-Z key and an optional location name. A link has a one-way delay in milliseconds and an independent installation cost in arbitrary units. Both are nonnegative integers. Example networks are synthetic. Changes stay in memory until **Save** downloads a JSON snapshot.

## Five-minute demonstration

1. **Routes** starts at Library A and Gateway G. Compare lowest latency, fewest hops and lowest cost. Play or scrub the trace. The last frame summarizes the answer. DFS displays visitation order and its discovery tree. The heap display is the internal array, with its minimum first.
2. In **Simulate a link outage**, disconnect Science C from Data center E. Observe the delay change from 9 to 13 ms. Load **Branch offices** from the network menu and remove C-D to see a complete outage. This temporary scenario affects only Routes. Leaving Routes or changing the topology clears it.
3. In **Planning**, choose **Check single failures**. A low-link DFS identifies C-D as a bridge and C and D as critical devices on Branch offices. Load **Classic demo** and compare Prim with Kruskal. Each selects four links costing 7 out of 28. A tree minimizes initial cost and loses redundancy. Disconnected topologies yield a minimum spanning forest, including isolated devices.
4. In **Packets**, use 12 packets, three arrivals per millisecond and five slots. Replay, then increase capacity to 12. Compare drops and mean delivery time. Each tick enqueues arrivals before dispatching one packet. A full source queue drops new arrivals. All dispatched packets follow the lowest-latency path. Playback skips idle time.
5. In **Trees**, insert ABCDE, look up E, and compare BST, AVL and left-leaning red-black height and rotations. Try another insertion order. The index rebuilds on a topology change. A lookup path is separate from a physical network route.
6. In **Analysis**, compare sorted links and use Quickselect. Inspect the actual adjacency chains and hash table. Add devices L and W to see their collision with A. Benchmark warmed WebAssembly calls on the current graph.
7. **Edit network** manages links and devices. Select an existing link to edit it, select a device in Edit to rename it, or drag it to reposition. Undo and redo cover topology and name edits. Save and reopen JSON to restore names and positions. Original Week 1 snapshots are supported.

## Implementation map

| Milestone | Implementation |
| --- | --- |
| Week 1 | Graph, linked adjacency lists, separate chaining, two history stacks, BFS queue, path stack, recursive DFS, merge sort, quick sort, Quickselect and SVG editor |
| Week 2 | `cpp/trees/DeviceTree.cpp` for BST, AVL and red-black insertion and search, `cpp/routing/Dijkstra.cpp` for indexed min-heap routing, `cpp/queue/PacketBuffer.cpp` for circular FIFO and packet ticks |
| Week 3 | `cpp/planning/SpanningForest.cpp` for Prim and Kruskal, `web/scripts/analysis.js` for performance, `tests/` for checks and `output/pdf/` for the report |

`cpp/Core.cpp` assembles the C++ modules into a single translation unit. Compile the entry points only. `cpp/web/Bridge.cpp` exposes the WebAssembly API. `web/scripts/` contains the browser client and `web/styles/main.css` holds the responsive design. Generated files are `web/generated/engine.js`, `dist/index.html` and the root `index.html`.

## Rebuild

Use Python 3.9+ and Zig 0.13.0. Put Zig on PATH or set the `ZIG` environment variable to its executable. No build tools are required just to open NetSim.

```sh
python build.py --publish
```

This rebuilds the engine and writes both single-file copies. Add `--web-only` to skip C++ compilation for UI changes. Omit `--publish` to leave the root copy untouched. The flag only writes local files. No upload occurs.

## Run checks

With MinGW in PowerShell, keep assertions enabled.

```powershell
g++ -std=c++17 -O2 -Wall -Wextra -pedantic tests/Checks.cpp -o checks.exe
.\checks.exe
```

For the optional browser suite use Node.js, Chrome and Playwright Core. The tests use a fresh headless browser and file URLs.

```powershell
npm install --no-save --package-lock=false playwright-core
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node tests/Browser.cjs
```

The app runs without npm. The suite covers both entry points, phone and desktop widths, all workspaces, import validation and saved layouts. To capture screenshots, set `NETSIM_SHOTS` to an existing directory before running.

To regenerate the report, first run the browser suite with `NETSIM_SHOTS` set. Install Python's `reportlab` package and run `python docs/report.py` with the same environment. The PDF includes the captured campus view and real benchmark measurements from that run.

## Scope

**Try a backup link.** In Branch offices, record the failure check. Use Edit network to add B-E with latency 6 and cost 4. Run the check again. There are now zero bridges and zero critical devices. In Routes, disable C-D and confirm that A can still reach F via B and E. This example assumes the new cable is physically independent.

The maximum is 26 devices and 325 undirected links. The planner assumes a fixed cost for each link. The packet experiment models a single source bottleneck with deterministic arrivals and propagation. It cannot predict actual traffic without link capacity, routing policy, measurements and downstream buffers. Timing results include JavaScript-to-WebAssembly overhead. Small differences can reflect timer resolution or system load.
