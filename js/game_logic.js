/**
 * 游戏核心逻辑模块
 * 作用：处理落子相关逻辑（坐标转换、获胜判定）
 * 设计：纯逻辑计算，不依赖DOM和绘制，仅依赖配置和状态
 */

// 导入配置常量和状态管理工具
import { GRID_CONFIG, GAME_CONFIG } from "./config.js";
import { StateManager } from "./game_state.js";

/**
 * 计算点击位置对应的最近棋盘交叉点
 * 作用：将画布像素坐标转换为棋盘索引（0-18），实现"吸附"效果
 * @param {number} clientX - 点击位置相对于画布的X像素坐标
 * @param {number} clientY - 点击位置相对于画布的Y像素坐标
 * @returns {Object} 交叉点的棋盘索引 {x: number, y: number}（0-18）
 */
export function getNearestGrid(clientX, clientY) {
    // 1. 转换为相对于棋盘网格的坐标（减去边框偏移量）
    const relativeX = clientX - GRID_CONFIG.borderOffset;
    const relativeY = clientY - GRID_CONFIG.borderOffset;

    // 2. 计算最近的格子索引（四舍五入到整数）
    let gridX = Math.round(relativeX / GRID_CONFIG.cellSize);
    let gridY = Math.round(relativeY / GRID_CONFIG.cellSize);

    // 3. 边界限制：确保索引在0-18范围内（不超出19x19棋盘）
    gridX = Math.max(0, Math.min(GRID_CONFIG.size - 1, gridX));
    gridY = Math.max(0, Math.min(GRID_CONFIG.size - 1, gridY));

    // 返回棋盘索引（用于落子和判定）
    return { x: gridX, y: gridY };
}

/**
 * 检查最新落子是否获胜（五子连线判定）
 * 核心逻辑：从落子位置向4个方向（水平、垂直、对角线、反对角线）检查连续同色棋子数
 * @param {number} x - 落子的棋盘X索引（0-18）
 * @param {number} y - 落子的棋盘Y索引（0-18）
 * @param {string} color - 落子颜色（black/white）
 * @returns {boolean} 是否获胜（true=获胜，false=未获胜）
 */
export function checkWin(x, y, color) {
    // 四个检查方向：水平（左右）、垂直（上下）、对角线（右下-左上）、反对角线（右上-左下）
    // 每个方向用[dx, dy]表示：dx=X方向增量，dy=Y方向增量
    const directions = [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1],
    ];

    // 遍历每个方向，检查是否有连续5子
    for (const [dx, dy] of directions) {
        let count = 1; // 初始计数：当前落子算1个

        // 1. 正方向检查（如水平方向向右、垂直方向向下）
        for (let i = 1; i < GAME_CONFIG.winCondition; i++) {
            const nx = x + dx * i; // 下一个棋子的X索引
            const ny = y + dy * i; // 下一个棋子的Y索引
            // 校验：坐标有效 + 该位置棋子颜色与当前落子一致
            if (
                isValidPos(nx, ny) &&
                StateManager.getState().chessboard[nx][ny] === color
            ) {
                count++; // 连续棋子数+1
            } else {
                break; // 颜色不一致或越界，停止该方向检查
            }
        }

        // 2. 反方向检查（如水平方向向左、垂直方向向上）
        for (let i = 1; i < GAME_CONFIG.winCondition; i++) {
            const nx = x - dx * i; // 上一个棋子的X索引
            const ny = y - dy * i; // 上一个棋子的Y索引
            // 校验：坐标有效 + 该位置棋子颜色与当前落子一致
            if (
                isValidPos(nx, ny) &&
                StateManager.getState().chessboard[nx][ny] === color
            ) {
                count++; // 连续棋子数+1
            } else {
                break; // 颜色不一致或越界，停止该方向检查
            }
        }

        // 3. 判定是否获胜：连续棋子数 >= 获胜条件（5）
        if (count >= GAME_CONFIG.winCondition) {
            return true;
        }
    }

    // 所有方向都未满足五子连线，返回未获胜
    return false;
}

/**
 * 校验坐标是否在棋盘范围内（内部辅助函数）
 * @param {number} x - 棋盘X索引
 * @param {number} y - 棋盘Y索引
 * @returns {boolean} 坐标是否有效（true=有效，false=无效）
 */
function isValidPos(x, y) {
    return x >= 0 && x < GRID_CONFIG.size && y >= 0 && y < GRID_CONFIG.size;
}
