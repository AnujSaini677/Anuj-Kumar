import heapq
from collections import deque


def build_graph(edges):
    """Build an undirected weighted adjacency list from edge records."""
    graph = {}

    for edge in edges:
        source = edge["source"]
        target = edge["target"]
        weight = edge["weight"]

        graph.setdefault(source, []).append((target, weight))
        graph.setdefault(target, []).append((source, weight))

    return graph


def bfs(graph, start, goal):
    """Find the shortest-hop path between start and goal using Breadth-First Search."""
    queue = deque([[start]])
    visited = {start}

    while queue:
        path = queue.popleft()
        node = path[-1]

        if node == goal:
            return path

        for neighbor, _ in graph.get(node, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(path + [neighbor])

    return []


def dfs(graph, start, goal):
    """Find a path between start and goal using iterative Depth-First Search."""
    stack = [[start]]
    visited = set()

    while stack:
        path = stack.pop()
        node = path[-1]

        if node == goal:
            return path

        if node in visited:
            continue

        visited.add(node)

        for neighbor, _ in reversed(graph.get(node, [])):
            if neighbor not in visited:
                stack.append(path + [neighbor])

    return []


def dijkstra(graph, start, goal):
    """Find the lowest-cost weighted path between start and goal using Dijkstra's algorithm."""
    priority_queue = [(0, start, [start])]
    distances = {start: 0}

    while priority_queue:
        cost, node, path = heapq.heappop(priority_queue)

        if cost > distances.get(node, float("inf")):
            continue

        if node == goal:
            return {
                "path": path,
                "cost": cost
            }

        for neighbor, weight in graph.get(node, []):
            new_cost = cost + weight

            if new_cost < distances.get(neighbor, float("inf")):
                distances[neighbor] = new_cost

                heapq.heappush(
                    priority_queue,
                    (new_cost, neighbor, path + [neighbor])
                )

    return {
        "path": [],
        "cost": None
    }
