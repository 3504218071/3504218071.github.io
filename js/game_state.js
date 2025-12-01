/**
 * 游戏状态管理模块
 * 作用：统一管理游戏核心状态（玩家、棋盘数据、游戏状态）
 * 设计：通过暴露方法操作状态，避免外部直接修改，保证数据安全
 */

// 导入棋盘配置（用于初始化棋盘大小）
import { GRID_CONFIG, GAME_CONFIG } from "./config.js";

/**
 * 游戏核心状态（内部私有，不对外暴露）
 * @type {Object}
 * @property {string} currentPlayer - 当前玩家（black/white）
 * @property {Array} chessboard - 棋盘数据：19x19二维数组，存储每个位置的棋子（black/white/null）
 * @property {boolean} isGameOver - 游戏是否结束
 * @property {string|null} winner - 获胜者（black/white/null）
 */
const gameState = {
    currentPlayer: GAME_CONFIG.firstPlayer, // 初始玩家：黑棋先行
    // 初始化19x19棋盘，所有位置默认为null（无棋子）
    chessboard: Array(GRID_CONFIG.size)
        .fill()
        .map(() => Array(GRID_CONFIG.size).fill(null)),
    isGameOver: false, // 初始状态：游戏未结束
    winner: null, // 初始状态：无获胜者
};

/**
 * 状态管理工具（对外暴露的API）
 * 提供获取、重置、修改状态的方法，封装状态操作逻辑
 */
export const StateManager = {
    /**
     * 获取当前游戏状态（浅拷贝，避免外部直接修改原始状态）
     * @returns {Object} 游戏状态副本
     */
    getState() {
        return { ...gameState }; // 浅拷贝：仅复制外层对象，二维数组仍为引用（但外部只读）
    },

    /**
     * 重置游戏状态（重新开始游戏时调用）
     * 作用：恢复到游戏初始状态
     */
    reset() {
        gameState.currentPlayer = GAME_CONFIG.firstPlayer; // 重置为先手玩家
        // 重置棋盘：重新创建19x19空数组
        gameState.chessboard = Array(GRID_CONFIG.size)
            .fill()
            .map(() => Array(GRID_CONFIG.size).fill(null));
        gameState.isGameOver = false; // 游戏未结束
        gameState.winner = null; // 无获胜者
    },

    /**
     * 切换当前玩家（落子成功后调用）
     * @returns {string} 切换后的玩家（black/white）
     */
    switchPlayer() {
        gameState.currentPlayer =
            gameState.currentPlayer === "black" ? "white" : "black";
        return gameState.currentPlayer;
    },

    /**
     * 落子操作（记录棋子到棋盘）
     * @param {number} x - 棋子在棋盘的X索引（0-18）
     * @param {number} y - 棋子在棋盘的Y索引（0-18）
     * @returns {boolean} 落子是否成功（失败场景：游戏结束、位置越界、已有棋子）
     */
    placeChess(x, y) {
        // 校验1：游戏已结束，不允许落子
        if (gameState.isGameOver) return false;
        // 校验2：坐标越界（超出19x19范围），不允许落子
        if (x < 0 || x >= GRID_CONFIG.size || y < 0 || y >= GRID_CONFIG.size)
            return false;
        // 校验3：目标位置已有棋子，不允许落子
        if (gameState.chessboard[x][y] !== null) return false;

        // 落子成功：记录当前玩家到棋盘对应位置
        gameState.chessboard[x][y] = gameState.currentPlayer;
        return true;
    },

    /**
     * 设置游戏结束状态（获胜时调用）
     * @param {string} winner - 获胜者（black/white）
     */
    setGameOver(winner) {
        gameState.isGameOver = true;
        gameState.winner = winner;
    },
};
