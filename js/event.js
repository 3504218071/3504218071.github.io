/**
 * 事件处理模块
 * 作用：绑定页面交互事件（画布点击、重新开始按钮），串联状态、绘制、逻辑模块
 * 设计：负责用户交互的响应，调用其他模块完成业务逻辑
 */

// 导入所需模块：状态管理、绘制、核心逻辑
import { StateManager } from "./game_state.js";
import {
    initRender,
    drawCanvasBorder,
    drawChessboard,
    drawChess,
    clearCanvas,
} from "./render.js";
import { getNearestGrid, checkWin } from "./game_logic.js";

/**
 * 全局DOM元素（内部私有）
 * 存储需要操作的DOM元素，避免重复获取
 */
let canvas, statusText, restartBtn;

/**
 * 初始化事件模块（入口方法）
 * 作用：接收DOM元素，初始化绘制环境，绑定事件监听
 * @param {HTMLCanvasElement} canvasElement - 画布DOM元素
 * @param {HTMLElement} statusElement - 状态文本DOM元素
 * @param {HTMLButtonElement} restartBtnElement - 重新开始按钮DOM元素
 */
export function initEvents(canvasElement, statusElement, restartBtnElement) {
    // 存储DOM元素到全局变量
    canvas = canvasElement;
    statusText = statusElement;
    restartBtn = restartBtnElement;

    // 初始化绘制环境（传递画布元素给render模块）
    initRender(canvas);

    // 绑定交互事件
    canvas.addEventListener("click", handleCanvasClick); // 画布点击事件（落子）
    restartBtn.addEventListener("click", handleRestart); // 重新开始按钮事件

    // 初始化状态文本（显示初始玩家）
    updateStatusText();
}

/**
 * 处理画布点击事件（核心交互：落子）
 * 响应流程：1. 校验游戏状态；2. 转换点击坐标；3. 尝试落子；4. 绘制棋子；5. 判定获胜；6. 切换玩家
 * @param {MouseEvent} e - 鼠标点击事件对象
 */
function handleCanvasClick(e) {
    // 1. 校验：游戏已结束则不响应点击
    const state = StateManager.getState();
    if (state.isGameOver) return;

    // 2. 获取点击位置相对于画布的坐标（修正画布偏移）
    const rect = canvas.getBoundingClientRect(); // 获取画布的视口位置
    const x = e.clientX - rect.left; // 点击X坐标 - 画布左偏移 = 相对画布X
    const y = e.clientY - rect.top; // 点击Y坐标 - 画布上偏移 = 相对画布Y

    // 3. 转换为棋盘索引（吸附到最近交叉点）
    const { x: gridX, y: gridY } = getNearestGrid(x, y);

    // 4. 尝试落子（状态模块校验：位置是否为空、游戏是否结束）
    const placeSuccess = StateManager.placeChess(gridX, gridY);
    if (!placeSuccess) return; // 落子失败（如位置已有棋子），直接返回

    // 5. 绘制棋子（传递棋盘索引和当前玩家颜色）
    drawChess(gridX, gridY, state.currentPlayer);

    // 6. 判定是否获胜（传递落子位置和颜色）
    if (checkWin(gridX, gridY, state.currentPlayer)) {
        StateManager.setGameOver(state.currentPlayer); // 设置游戏结束状态
        statusText.textContent = `游戏结束！${
            state.currentPlayer === "black" ? "黑棋" : "白棋"
        }获胜！`;
        return; // 获胜后终止流程，不切换玩家
    }

    // 7. 落子成功且未获胜，切换玩家并更新状态文本
    StateManager.switchPlayer();
    updateStatusText();
}

/**
 * 处理重新开始按钮事件
 * 响应流程：1. 重置游戏状态；2. 清空画布；3. 重新绘制棋盘；4. 更新状态文本
 */
function handleRestart() {
    // 1. 重置游戏状态（状态模块：清空棋盘、恢复初始玩家、重置游戏结束标志）
    StateManager.reset();

    // 2. 清空画布（绘制模块：清除所有绘制内容）
    clearCanvas();

    // 3. 重新绘制棋盘边框和网格（恢复初始棋盘样式）
    drawCanvasBorder();
    drawChessboard();

    // 4. 更新状态文本（显示初始玩家）
    updateStatusText();
}

/**
 * 更新状态文本（根据当前游戏状态）
 * 作用：统一管理状态文本的显示逻辑，避免重复代码
 */
function updateStatusText() {
    const state = StateManager.getState();
    if (state.isGameOver) {
        // 游戏结束：显示获胜者
        statusText.textContent = `游戏结束！${
            state.winner === "black" ? "黑棋" : "白棋"
        }获胜！`;
    } else {
        // 游戏进行中：显示当前玩家
        statusText.textContent = `当前玩家：${
            state.currentPlayer === "black" ? "黑棋" : "白棋"
        }`;
    }
}
