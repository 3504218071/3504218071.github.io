/**
 * 游戏配置常量模块
 * 作用：集中管理所有固定配置参数，便于统一修改和维护
 * 原则：只存常量，不包含任何逻辑
 */

/**
 * 棋盘配置
 * @type {Object}
 * @property {number} size - 棋盘格子数（19x19标准五子棋）
 * @property {number} cellSize - 每个格子的像素大小
 * @property {number} borderOffset - 棋盘边框到网格的偏移量（避免网格贴边）
 * @property {number} starPointRadius - 星位和天元的绘制半径
 */
export const GRID_CONFIG = {
    size: 19, // 棋盘尺寸：19x19格（标准五子棋规格）
    cellSize: 32, // 每个格子的像素大小（640px画布适配）
    borderOffset: 32, // 网格到画布边框的距离（避免网格贴边框）
    starPointRadius: 6, // 星位和天元的圆点半径（视觉协调）
};

/**
 * 棋子配置
 * @type {Object}
 * @property {number} radius - 棋子绘制半径
 * @property {Array} blackGradient - 黑棋径向渐变配置（增强立体效果）
 * @property {Array} whiteGradient - 白棋径向渐变配置
 * @property {Object} borderColor - 棋子边框颜色（区分黑白棋）
 */
export const CHESS_CONFIG = {
    radius: 14, // 棋子半径（适配32px格子，避免过大/过小）
    blackGradient: [
        // 黑棋渐变：内浅外深，模拟高光
        { stop: 0, color: "#666666" }, // 内圈高光色
        { stop: 1, color: "#000000" }, // 外圈底色
    ],
    whiteGradient: [
        // 白棋渐变：内白外灰，模拟高光
        { stop: 0, color: "#ffffff" }, // 内圈高光色
        { stop: 1, color: "#cccccc" }, // 外圈底色
    ],
    borderColor: {
        black: "#333333", // 黑棋边框色（略浅于底色，增强轮廓）
        white: "#999999", // 白棋边框色（略深于底色，增强轮廓）
    },
};

/**
 * 游戏规则配置
 * @type {Object}
 * @property {string} firstPlayer - 先手玩家（黑棋先行，五子棋规则）
 * @property {number} winCondition - 获胜条件：五子连线
 */
export const GAME_CONFIG = {
    firstPlayer: "black", // 先手玩家：黑棋（默认规则）
    winCondition: 5, // 获胜条件：连续5子连线
};
