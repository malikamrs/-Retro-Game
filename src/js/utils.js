/**
 * @todo
 * @param index - индекс поля
 * @param boardSize - размер квадратного поля (в длину или ширину)
 * @returns строка - тип ячейки на поле:
 *
 * top-left
 * top-right
 * top
 * bottom-left
 * bottom-right
 * bottom
 * right
 * left
 * center
 *
 * @example
 * ```js
 * calcTileType(0, 8); // 'top-left'
 * calcTileType(1, 8); // 'top'
 * calcTileType(63, 8); // 'bottom-right'
 * calcTileType(7, 7); // 'left'
 * ```
 * */
export function calcTileType(index, boardSize) {
  const row = Math.floor(index / boardSize);
  const col = (index % boardSize);

  const top = row === 0;
  const bottom = row === boardSize - 1;
  const left = col === 0;
  const right = col === boardSize - 1;

  if (top && left) return 'top-left';
  if (top && right) return 'top-right';
  if (bottom && left) return 'bottom-left';
  if (bottom && right) return 'bottom-right';
  if (top) return 'top';
  if (bottom) return 'bottom';
  if (left) return 'left';
  if (right) return 'right';

  return 'center';
}

export function calcHealthLevel(health) {
  if (health < 15) {
    return 'critical';
  }

  if (health < 50) {
    return 'normal';
  }

  return 'high';
}

export function formatCharacterInfo(character) {
  return `\u{1F396}${character.level} \u{2694}${character.attack} \u{1F6E1}${character.defence} \u{2764}${character.health}`;
}

export function canMove(fromIndex, toIndex, boardSize, moveRange) {
  const rowStart = Math.floor(fromIndex / boardSize);
  const colStart = fromIndex % boardSize;
  const rowEnd = Math.floor(toIndex / boardSize);
  const colEnd = toIndex % boardSize;

  const rowDiff = Math.abs(rowStart - rowEnd);
  const colDiff = Math.abs(colStart - colEnd);

  if (rowDiff > moveRange || colDiff > moveRange) return false;
  if (rowDiff === 0 && colDiff === 0) return false;

  return rowDiff === 0 || colDiff === 0 || rowDiff === colDiff;
}

export function canAttack(fromIndex, toIndex, boardSize, attackRange) {
  const rowStart = Math.floor(fromIndex / boardSize);
  const colStart = fromIndex % boardSize;
  const rowEnd = Math.floor(toIndex / boardSize);
  const colEnd = toIndex % boardSize;

  const rowDiff = Math.abs(rowStart - rowEnd);
  const colDiff = Math.abs(colStart - colEnd);

  if (rowDiff === 0 && colDiff === 0) return false;

  return rowDiff <= attackRange && colDiff <= attackRange;
}

export function getDistance(pos1, pos2, boardSize) {
  const x1 = pos1 % boardSize;
  const y1 = Math.floor(pos1 / boardSize);
  const x2 = pos2 % boardSize;
  const y2 = Math.floor(pos2 / boardSize);
  return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
}
