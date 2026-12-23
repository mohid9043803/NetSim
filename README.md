# NetSim • Week 1

## Run
Extract the whole archive. Open web/index.html in Chrome or through VS Code Run Code. Keep its three sibling directories in place. The UI uses classic scripts so it works directly from disk.

## Publish
For the existing GitHub Pages setup, replace the root index.html on main with dist/index.html. This single generated copy includes the styles, JavaScript and WebAssembly. To keep the published code modular instead, upload the **contents** of web/ together at the publishing root. Keep the relative paths intact. The project ZIP includes both options.

## Edit
- cpp/Core.cpp includes the C++ modules in dependency order. These files form a single translation unit. Compile the entry point, never every .cpp as a separate program.
- cpp/graph and cpp/adjacency own topology records and neighbour lists. cpp/hash handles device membership.
- cpp/bfs uses cpp/queue and cpp/stack. cpp/dfs uses recursive calls. cpp/history owns the two linked snapshot stacks.
- cpp/merge_sort and cpp/quick_sort operate on cost. cpp/quickselect ranks latency. The latter two partition-based algorithms share cpp/partition.
- cpp/web/Bridge.cpp exposes operations to the browser. Runtime.cpp supplies small WASI-specific memory helpers.
- web/index.html contains markup. web/styles/main.css controls layout. web/scripts separates the engine wrapper, graph renderer, traversals, editing, analysis, file I/O and startup.
- web/generated/engine.js is generated C++ WebAssembly encoded for offline loading. Do not edit it or dist/index.html by hand.

## Build from the project root
Only needed after edits. Requires Python 3.9+ and, for C++ changes, Zig 0.13.0 on PATH. Zig supplies the C++ toolchain targeting WebAssembly. The code uses C++17. On Windows substitute py for python if needed.

    python build.py

For HTML, CSS or JavaScript edits only, refresh web/index.html and regenerate the one-file deployment with

    python build.py --web-only

## Native tests with MinGW
Run in the project root with g++ on PATH. No Qt needed.

    g++ -std=c++17 tests/Checks.cpp -o checks.exe
    .\checks.exe

The tests exercise the graph, traversal, history and ordering algorithms independently of the UI. The live graph starts fresh on reload. Save a JSON snapshot before leaving the page.


Traversals of graphs include bfs, dfs.
