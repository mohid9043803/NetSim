"""Build the illustrated project report from a Browser.cjs capture directory."""
import json
import os
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfgen.canvas import Canvas

source = Path(os.environ['NETSIM_SHOTS'])
file = Path(__file__).resolve().parents[1] / 'output/pdf/NetSim-Project-Report.pdf'
file.parent.mkdir(exist_ok=True, parents=True)
pdf = Canvas(str(file), pagesize=A4)
pdf.setTitle('NetSim | Campus network planning and simulation')
pdf.setAuthor('NetSim project')
width, height = A4
left, right = 44, width-44
content = right-left
navy = '#102338'
ink = '#263D54'
muted = '#49637B'
green = '#00695E'
wash = '#E5F6F1'
line = '#CFDAE2'
normal, bold = 'Helvetica', 'Helvetica-Bold'


def text(x, top, value, size=10.5, color=ink, font=normal, align='left'):
    pdf.setFillColor(HexColor(color))
    pdf.setFont(font, size)
    out = pdf.drawString if align == 'left' else pdf.drawRightString
    out(x, height-top, str(value))


def rect(x, top, w, h, color):
    pdf.setFillColor(HexColor(color))
    pdf.rect(x, height-top-h, w, h, stroke=0, fill=1)


def paragraph(y, body, size=10.8, color=ink, w=content, x=left, leading=15):
    for row in simpleSplit(body, normal, size, w):
        text(x, y, row, size, color)
        y += leading
    return y


def page(index, category, title):
    rect(left, 34, 19, 4, green)
    text(left+26, 40, 'NETSIM    /    DATA STRUCTURES & ALGORITHMS', 9, green, bold)
    text(right, 40, category.upper(), 9, muted, bold, 'right')
    rect(left, 54, content, .7, line)
    text(left, 94, title, 25, navy, bold)
    rect(left, 791, content, .6, line)
    text(left, 808, 'NetSim   /   Project report', 9, muted)
    text(right, 808, f'{index:02d}   /   05', 9, muted, bold, 'right')


def heading(y, title):
    text(left, y, title, 14, navy, bold)
    return y+21


def table(y, headers, rows, sizes, step=25, highlight=None):
    for i, row in enumerate([headers] + rows):
        if i == 0:
            rect(left, y, content, step, navy)
        elif i == highlight:
            rect(left, y, content, step, wash)
        elif i % 2 == 0:
            rect(left, y, content, step, '#F2F6F9')
        x = left
        for j, value in enumerate(row):
            font = bold if not i or not j else normal
            size = 9.6
            assert pdf.stringWidth(str(value), font, size) <= sizes[j]-12, value
            text(x+7, y+step*.5+3.3, value, size, '#FFFFFF' if not i else ink, font)
            x += sizes[j]
        y += step
    rect(left, y, content, .5, line)
    return y


def insight(y, title, body):
    rows = simpleSplit(body, normal, 10.4, content-32)
    assert y+40+len(rows)*14 <= 785, (title, y, len(rows))
    rect(left, y, content, 40+len(rows)*14, wash)
    rect(left, y, 3, 40+len(rows)*14, green)
    text(left+15, y+19, title, 11, green, bold)
    paragraph(y+36, body, 10.4, ink, content-32, left+15, 14)


page(1, 'Overview', 'Campus network planning and simulation')
paragraph(122, 'Which path gives a library the fastest access to a gateway? What happens if a cable fails? NetSim lets students test routing, installation cost and reliability on the same network.', 12, ink, leading=17)
image = ImageReader(str(source / 'campus.png'))
w, h = image.getSize()
img_h = content*h/w
pdf.drawImage(image, left, height-163-img_h, width=content, height=img_h)
y = paragraph(180+img_h, 'Figure 1. The campus example. The selected route passes through Science and the Data center.', 9.4, muted)
y = heading(y+23, 'A planning decision')
y = paragraph(y, 'Seven buildings share eleven proposed links. Each link has a delay in milliseconds and a separate installation cost. The fastest path from Library A to Gateway G takes 9 ms and costs 21 units. The cheapest path costs 8 units and takes 13 ms. The preferred route depends on the objective.')
y = heading(y+19, 'Scope and implementation')
y = paragraph(y, 'The browser runs the C++17 engine locally as WebAssembly. JavaScript reads graph records and execution steps, then renders an interactive SVG. Users can adjust the layout, edit weights and save a JSON snapshot. All three example networks use synthetic data.')
insight(y+16, 'Main finding', 'Disabling the C-E link raises the fastest A-to-G delay from 9 ms to 13 ms. Two alternatives tie. Both preserve service, but neither meets a hypothetical 10 ms target.')
pdf.showPage()

page(2, 'Design', 'How the simulator represents a network')
y = paragraph(124, 'Each A-Z device ID maps to an integer from 0 to 25. The graph is undirected. A link appears in both endpoint lists and once in the installation inventory. Edits reject self-links, duplicates, unknown endpoints and negative weights.')
y = heading(y+19, 'Storage and operations')
y = table(y, ['Structure', 'Role in NetSim', 'Cost or constraint'], [
    ['Adjacency lists', 'Linked neighbour records', 'O(V + E) space'],
    ['Hash table', 'Device membership by ASCII key', '11 buckets, chained'],
    ['Two stacks', 'Past and future topology snapshots', 'O(V + E) per snapshot'],
    ['Array queue', 'BFS discovery order', 'O(1) per operation'],
    ['Path stack', 'Reverse the BFS parent chain', 'O(V) space'],
    ['Indexed min-heap', 'Dijkstra priority updates', 'O(log V) per update'],
    ['Disjoint sets', 'Kruskal cycle checks', 'Rank and compression']
], [126, 220, 161])
y = paragraph(y+19, 'V counts devices and E counts physical links. The fixed ID range permits 26 devices and 325 undirected links. The hash demonstration uses A, L and W, whose ASCII values have the same remainder modulo 11.', 10.3, muted)
y = heading(y+19, 'Classic demo  /  A to E')
y = table(y, ['Objective', 'Returned path', 'Hops', 'Delay', 'Cost'], [
    ['BFS, fewest hops', 'A - B - E', '2', '13 ms', '10'],
    ['Dijkstra, latency', 'A - C - B - D - E', '4', '7 ms', '15'],
    ['Dijkstra, cost', 'A - B - D - E', '3', '9 ms', '7']
], [155, 137, 65, 80, 70], highlight=2)
y = paragraph(y+21, 'BFS marks devices when enqueuing them. Dijkstra settles the minimum pending distance and improves neighbouring distances. Equal weights favor fewer hops. Recursive DFS visits A, C, D, E and B in this example. Its discovery tree shows where a search backtracks.')
insight(y+16, 'Data integrity', 'Imports build a separate graph before replacing the current one. Undo restores names, topology and saved positions. Outage experiments use a separate graph so testing a failure leaves the installed links intact.')
pdf.showPage()

page(3, 'Experiments', 'Installation cost and failure recovery')
y = paragraph(124, 'Prim grows a tree using the cheapest crossing edge. Kruskal uses merge sort and accepts a link only if it joins two different sets. Disconnected networks produce a minimum spanning forest, with a separate tree for each component.')
y = heading(y+19, 'Classic demo  /  Minimum investment')
y = table(y, ['Candidate', 'Links', 'Cost units', 'Reduction'], [
    ['All proposed links', '7', '28', 'Baseline'],
    ['Prim', '4', '7', '75%'],
    ['Kruskal', '4', '7', '75%']
], [190, 78, 108, 131])
y = paragraph(y+20, 'The four selected links are A-B, B-C, C-D and D-E. Their costs are 1, 2, 3 and 1. Removing any tree link disconnects the tree. The 75% figure compares two synthetic designs and excludes maintenance and downtime costs.')
y = heading(y+21, 'Branch offices  /  Test an independent backup')
y = paragraph(y, 'Two groups of three offices share one link, C-D. A low-link DFS detects bridges and articulation points in the installed topology. Adding B-E creates a second crossing that uses different endpoints.')
# Draw both topologies at print resolution from the Branch offices example.
for col in range(2):
    x = left+col*260
    rect(x,y+5,247,128,'#F1F6F9')
    text(x+12,y+23, ['Original network', 'With B-E backup'][col], 10, navy, bold)
    points = dict(A=(29,79), B=(80,51), C=(80,108), D=(164,108), E=(164,51), F=(217,79))
    for edge in ['AB','BC','AC','CD','DE','DF','EF']+(['BE'] if col else []):
        (u,v),(p,q) = [points[c] for c in edge]
        color = green if edge=='BE' else '#C94856' if edge=='CD' and not col else '#8197AC'
        pdf.setStrokeColor(HexColor(color))
        pdf.setLineWidth(2.4 if edge in ['CD','BE'] else 1.3)
        pdf.line(x+u,height-y-v,x+p,height-y-q)
    for key,(u,v) in points.items():
        pdf.setFillColor(HexColor(navy))
        pdf.circle(x+u,height-y-v,10,stroke=0,fill=1)
        text(x+u-3.5,y+v+3.4,key,9.5,'#FFFFFF',bold)
y = table(y+146, ['Design', 'Bridges', 'Critical devices', 'A to F with C-D down'], [
    ['Original', 'C-D', 'C and D', 'Disconnected'],
    ['B-E added', 'None', 'None', 'A - B - E - F, 11 ms']
], [116, 80, 135, 176], highlight=2)
insight(y+21, 'Recommendation', 'The tested B-E link costs 4 units and adds 6 ms between Finance and North. Check that the backup uses a separate conduit and power source. A graph alone cannot establish physical independence.')
pdf.showPage()

page(4, 'Experiments', 'Indexing and packet queues')
y = paragraph(124, 'NetSim uses the current device keys for three insertion experiments. Each step shows the tree after insertion. A final search highlights the root-to-key path. Rebuilding the index with another order reveals the effect of input order.')
y = heading(y+18, 'Insert A, B, C, D, E and look up E')
y = table(y, ['Index', 'Levels', 'Rotations', 'Search path', 'Comparisons'],[
    ['Plain BST', '5', '0', 'A - B - C - D - E', '5'],
    ['AVL', '3', '2', 'B - D - E', '3'],
    ['Red-black', '3', '3', 'D - E', '2']
], [105, 68, 86, 136, 112])
y = paragraph(y+20, 'Height counts occupied levels. A plain BST may need O(V) comparisons for a lookup. AVL uses rotations to limit the difference in child heights to one. Left-leaning red-black insertion rotates or recolors nodes to preserve equal black height. Both balanced indexes guarantee O(log V) lookup.')
y = heading(y+19, 'Send 12 packets over the 7 ms route')
y = paragraph(y, 'Three packets arrive every millisecond for four ticks. Each tick enqueues arrivals first, drops excess arrivals, then dispatches one packet. Head and tail indices wrap modulo capacity. A separate size field distinguishes full and empty queues when the indices coincide.')
y = table(y+10, ['Source buffer', 'Delivered', 'Dropped', 'Mean delay of deliveries'],[
    ['5 slots', '8', '4', '9.5 ms'],
    ['12 slots', '12', '0', '11.0 ms']
], [130, 92, 90, 195])
y = paragraph(y+21, 'The smaller buffer drops packets 8, 9, 11 and 12. The surviving packets wait a total of 20 ms. Dividing by eight and adding 7 ms gives 9.5 ms. With twelve slots, all packets enter the queue and the average wait rises to 4 ms.')
y = heading(y+19, 'What the model leaves out')
y = paragraph(y, 'One source buffer serves a single flow at a fixed rate. Link latencies are additive. The model does not include per-router contention, retransmission, variable packet sizes, routing convergence or measured bandwidth. The playback clock skips idle intervals.')
insight(y+16, 'Practical trade-off', 'A larger queue prevents loss in this burst but raises the mean delay for delivered packets. For time-sensitive applications, compare loss and delay together before choosing a buffer size.')
pdf.showPage()

page(5, 'Evaluation', 'Performance and verification')
y = paragraph(122, 'Campus network, seven devices and eleven links. Chrome ran the local WebAssembly build on Windows. Each value is the median of five warmed batch averages, in microseconds per operation. Timing includes the browser bridge and excludes drawing and playback.')
measurements = json.loads((source/'timings.json').read_text(encoding='utf8'))
assert len(measurements) == 12
y = table(y+9, ['Operation','Time growth','Microseconds','Runs per batch'], measurements,
          [163, 127, 106, 111], step=21)
y = paragraph(y+17, 'Routes use A to G. Tree builds use sorted IDs. Quickselect finds the middle latency rank. Merge sort is stable. Quick sort and Quickselect use two-way partitioning, so repeated equal values can trigger quadratic work. Small timing differences can reflect timer precision and machine load.', 10.2, muted, leading=14)
y = heading(y+16, 'Verification results')
y = paragraph(y, 'The native C++17 suite passed 100 seeded graph trials. Floyd-Warshall checked hop counts and both Dijkstra objectives. Prim and Kruskal agreed on costs and components. Simulated removals checked every bridge and critical device. Tree tests verified ordering, balance and colors. Queue tests covered 96 burst and capacity combinations.', 10.5, leading=14)
y = paragraph(y+9, 'Headless Chrome passed both entry points and all six workspaces. Tests included 320 to 1440 px layouts, JSON recovery, undo and redo, a full 325-link graph, zero latency and the B-E backup. Run tests/Checks.cpp and tests/Browser.cjs as described in README.md.', 10.5, leading=14)
insight(y+13, 'Next experiment', 'Collect anonymized campus link delays and installation quotes. Compare estimated paths with independent measurements, then add per-router queues to test competing flows and peak-hour congestion.')
pdf.showPage()
pdf.save()
print(file)
