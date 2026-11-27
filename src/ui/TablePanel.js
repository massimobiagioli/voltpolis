import { theme } from '../core/services.js';
import { createModal } from './Overlay.js';

const PANEL = { width: 760, introSize: 17, noteSize: 14, gap: 14 };
const TABLE = {
  minRowHeight: 40,
  compactRowHeight: 30,
  headerHeight: 38,
  fontSize: 17,
  compactFontSize: 14,
  headerSize: 15,
  cellPadding: 14,
  cellPaddingY: 8,
  radius: 10,
  stripeAlpha: 0.35,
  headerAlpha: 0.18,
  columns: [
    { key: 'name', ratio: 0.34, bold: true, color: 'text' },
    { key: 'details', ratio: 0.48, bold: false, color: 'textDim' },
    { key: 'quantity', ratio: 0.18, bold: true, color: 'textDim' },
  ],
};

const cellValue = (row, key) => (key === 'quantity' ? `× ${row.quantity}` : row[key]);

export function showTablePanel(scene, { title, intro, headers, rows, note, closeLabel, closeHint, onClose }) {
  const modal = createModal(scene, { title, width: PANEL.width, closeLabel, closeHint, showCross: true, onClose });
  const { innerWidth, makeText } = modal;
  const introText = intro ? makeText(intro, PANEL.introSize, theme.css('textDim')) : null;
  const noteText = note ? makeText(note, PANEL.noteSize, theme.css('accent')) : null;
  const columnWidths = TABLE.columns.map((column) => innerWidth * column.ratio);
  const wrapWidth = (index) => columnWidths[index] - TABLE.cellPadding * 2;

  const headerCells = TABLE.columns.map((column, index) =>
    makeText(headers[column.key], TABLE.headerSize, theme.css('primary'), {
      fontStyle: 'bold',
      wordWrap: { width: wrapWidth(index), useAdvancedWrap: true },
    }),
  );

  const buildRows = (fontSize, minHeight) =>
    rows.map((row) => {
      const cells = TABLE.columns.map((column, index) =>
        makeText(cellValue(row, column.key), fontSize, theme.css(column.color), {
          fontStyle: column.bold ? 'bold' : 'normal',
          wordWrap: { width: wrapWidth(index), useAdvancedWrap: true },
        }),
      );
      const height = Math.max(minHeight, ...cells.map((cell) => cell.height + TABLE.cellPaddingY * 2));
      return { cells, height };
    });

  const fixedHeight =
    (introText ? introText.height + PANEL.gap : 0) + TABLE.headerHeight + PANEL.gap + (noteText ? noteText.height + PANEL.gap : 0);
  const tableHeight = (built) => built.reduce((sum, row) => sum + row.height, 0);
  let tableRows = buildRows(TABLE.fontSize, TABLE.minRowHeight);
  if (fixedHeight + tableHeight(tableRows) > modal.maxContentHeight()) {
    tableRows.forEach((row) => row.cells.forEach((cell) => cell.destroy()));
    tableRows = buildRows(TABLE.compactFontSize, TABLE.compactRowHeight);
  }

  const { left, top } = modal.layout(fixedHeight + tableHeight(tableRows));
  const graphics = scene.add.graphics();
  modal.root.addAt(graphics, 3);
  const columnX = [];
  columnWidths.reduce((offset, width) => {
    columnX.push(offset);
    return offset + width;
  }, left);

  let cursor = top;
  if (introText) {
    introText.setPosition(left, cursor);
    cursor += introText.height + PANEL.gap;
  }

  graphics.fillStyle(theme.color('primary'), TABLE.headerAlpha);
  graphics.fillRoundedRect(left, cursor, innerWidth, TABLE.headerHeight, TABLE.radius);
  headerCells.forEach((cell, index) => {
    cell.setPosition(columnX[index] + TABLE.cellPadding, cursor + TABLE.headerHeight / 2).setOrigin(0, 0.5);
  });
  cursor += TABLE.headerHeight;

  tableRows.forEach((row, rowIndex) => {
    if (rowIndex % 2 === 0) {
      graphics.fillStyle(theme.color('panelAlt'), TABLE.stripeAlpha);
      graphics.fillRoundedRect(left, cursor, innerWidth, row.height, TABLE.radius);
    }
    row.cells.forEach((cell, index) => {
      cell.setPosition(columnX[index] + TABLE.cellPadding, cursor + row.height / 2).setOrigin(0, 0.5);
    });
    cursor += row.height;
  });
  cursor += PANEL.gap;
  noteText?.setPosition(left, cursor);

  return { root: modal.root, close: modal.close, destroy: modal.destroy };
}
