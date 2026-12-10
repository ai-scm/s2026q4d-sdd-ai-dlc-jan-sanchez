#!/usr/bin/env python3
"""Create an editable, uncompressed draw.io mind map from a JSON outline."""
import argparse
import json
from pathlib import Path
import xml.etree.ElementTree as ET

COLORS = [('#DBEAFE', '#2563EB'), ('#DCFCE7', '#15803D'),
          ('#FEF3C7', '#B45309'), ('#F3E8FF', '#7E22CE'),
          ('#CFFAFE', '#0E7490'), ('#FCE7F3', '#BE185D'),
          ('#FFEDD5', '#C2410C'), ('#E2E8F0', '#475569')]


def label(value):
    if not isinstance(value, str) or not value.strip() or len(value.strip()) > 100:
        raise ValueError('Each label must contain 1-100 characters.')
    value = value.strip()
    if any(ord(c) < 32 and c not in '\t\n\r' for c in value):
        raise ValueError('Invalid XML control character in label.')
    return value


def validate(data):
    title = label(data['title'])
    branches = data['branches']
    if not isinstance(branches, list) or not 1 <= len(branches) <= 8:
        raise ValueError('Expected 1-8 branches.')
    result = []
    for branch in branches:
        children = branch['children']
        if not isinstance(children, list) or len(children) > 5:
            raise ValueError('Each branch may contain 0-5 children.')
        result.append((label(branch['label']), [label(c) for c in children]))
    return title, result


def generate(data):
    title, branches = validate(data)
    sides = [[(i, b) for i, b in enumerate(branches) if i % 2 == s] for s in range(2)]
    def group_height(branch):
        return max(84, len(branch[1]) * 76 - 12) + 36
    totals = [sum(group_height(b) for _, b in side) for side in sides]
    height = max(400, max(totals) + 80)
    width = 1640
    doc = ET.Element('mxfile', {'host': 'app.diagrams.net'})
    diagram = ET.SubElement(doc, 'diagram', {'id': 'mindmap', 'name': 'Mapa mental'})
    model = ET.SubElement(diagram, 'mxGraphModel', {
        'grid': '1', 'gridSize': '10', 'page': '1', 'pageScale': '1',
        'pageWidth': str(width), 'pageHeight': str(height), 'connect': '1',
        'arrows': '1', 'fold': '1', 'guides': '1', 'tooltips': '1'})
    root = ET.SubElement(model, 'root')
    ET.SubElement(root, 'mxCell', {'id': '0'})
    ET.SubElement(root, 'mxCell', {'id': '1', 'parent': '0'})
    def vertex(id_, text, x, y, w, h, fill, stroke, font, bold=False):
        style = (f'rounded=1;whiteSpace=wrap;html=0;fillColor={fill};'
                 f'strokeColor={stroke};strokeWidth=2;fontColor={font};'
                 f'fontSize={16 if bold else 13};fontStyle={1 if bold else 0};spacing=8;')
        cell = ET.SubElement(root, 'mxCell', {'id': id_, 'value': text,
                             'style': style, 'vertex': '1', 'parent': '1'})
        ET.SubElement(cell, 'mxGeometry', {'x': str(x), 'y': str(y),
                      'width': str(w), 'height': str(h), 'as': 'geometry'})
    def edge(id_, source, target, color, left):
        direction = 'exitX=0;entryX=1;' if left else 'exitX=1;entryX=0;'
        cell = ET.SubElement(root, 'mxCell', {'id': id_, 'edge': '1', 'parent': '1',
            'source': source, 'target': target, 'style': 'edgeStyle=orthogonalEdgeStyle;'
            'rounded=1;endArrow=none;strokeWidth=2;exitY=0.5;entryY=0.5;'
            f'strokeColor={color};{direction}'})
        ET.SubElement(cell, 'mxGeometry', {'relative': '1', 'as': 'geometry'})
    vertex('topic', title, 700, height//2-50, 240, 100, '#1E293B', '#0F172A', '#FFFFFF', True)
    for side, entries in enumerate(sides):
        left = side == 0
        y = (height-totals[side])//2
        for i, (name, children) in entries:
            group = group_height((name, children))
            center = y + (group-36)//2
            fill, color = COLORS[i]
            bid = f'b{i}'
            vertex(bid, name, 400 if left else 1000, center-42, 240, 84, fill, color, '#172033', True)
            edge(f'e{i}', 'topic', bid, color, left)
            start = center - (len(children)*76-12)//2
            for j, text in enumerate(children):
                cid = f'b{i}c{j}'
                vertex(cid, text, 60 if left else 1340, start+j*76, 240, 64, '#FFFFFF', color, '#172033')
                edge(f'e{i}c{j}', bid, cid, color, left)
            y += group
    ET.indent(doc, space='  ')
    return ET.ElementTree(doc)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--overwrite', action='store_true')
    args = parser.parse_args()
    if args.output.suffix.lower() != '.drawio':
        parser.error('Output must end in .drawio')
    if args.output.exists() and not args.overwrite:
        parser.error('Output exists; choose another path or use --overwrite.')
    try:
        data = json.loads(args.input.read_text(encoding='utf-8'))
        tree = generate(data)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with args.output.open('wb' if args.overwrite else 'xb') as stream:
            tree.write(stream, encoding='utf-8', xml_declaration=True)
        ET.parse(args.output)
    except (OSError, ValueError, TypeError, KeyError, AttributeError, ET.ParseError) as exc:
        parser.exit(1, f'Error: {exc}\n')
    print(f'Created {args.output}')


if __name__ == '__main__':
    main()
