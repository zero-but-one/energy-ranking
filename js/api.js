// API接口模块 - 模拟数据生成和接口调用
class API {
    static baseURL = 'http://localhost:8080/api'; // 后端API基础URL

    // 生成固定的寝室数据（使用固定随机种子确保数据一致性）
    static generateFixedDorms() {
        // 使用固定的随机种子确保每次生成相同的数据
        const fixedRandom = (min, max) => {
            return min + (max - min) * 0.5; // 固定值，确保数据一致性
        };
        
        const dorms = [];
        const buildingSections = ['A', 'B'];
        const buildingNumbers = ['01', '02', '03', '04', '05', '06'];
        const floors = [1, 2, 3, 4, 5, 6];
        
        // 生成固定的50个寝室数据
        for (let i = 1; i <= 50; i++) {
            const sectionIndex = (i - 1) % 2;
            const numberIndex = (i - 1) % 6;
            const floorIndex = (i - 1) % 6;
            
            const section = buildingSections[sectionIndex];
            const number = buildingNumbers[numberIndex];
            const floor = floors[floorIndex];
            const room = ((i - 1) % 20) + 1;
            
            // 使用固定算法生成数据，确保一致性
            const baseValue = i * 10;
            const totalEnergy = 80 + (i % 120); // 80-200度之间，确保有低用电量寝室
            const savedEnergy = 30 + (i % 70);   // 30-100度之间
            const progress = -5 + (i % 35);      // -5到+30%之间
            
            // 特殊情况说明
            let specialReason = '';
            if (i % 10 === 0) {
                const reasons = [
                    "医疗设备用电需求",
                    "实习期间用电特殊",
                    "假期留校特殊用电",
                    "科研项目用电需求",
                    "特殊设备运行需求"
                ];
                specialReason = reasons[i % reasons.length];
            }
            
            dorms.push({
                id: i,
                dormNumber: `${section}${number}-${floor}${room.toString().padStart(2, '0')}`,
                building: `${section}${number}`,
                floor: floor,
                room: room,
                totalEnergy: totalEnergy,
                savedEnergy: savedEnergy,
                progress: progress,
                special: i % 10 === 0, // 每10个寝室有一个特殊情况
                specialReason: specialReason, // 特殊情况说明
                authorized: true
            });
        }
        
        return dorms;
    }

    // 缓存固定的寝室数据
    static cachedDorms = null;

    // 获取固定的寝室数据
    static getFixedDorms() {
        if (!this.cachedDorms) {
            this.cachedDorms = this.generateFixedDorms();
        }
        return this.cachedDorms;
    }

    // 获取排行榜数据
    static async getRankingData(filters = {}) {
        // 模拟API延迟
        await this.delay(500);
        
        const { period = 'day', type = 'saving', building = 'all', floor = 'all' } = filters;
        let dorms = this.getFixedDorms(); // 使用固定的数据
        
        // 应用筛选条件
        if (building !== 'all') {
            dorms = dorms.filter(dorm => dorm.building == building);
        }
        
        if (floor !== 'all') {
            dorms = dorms.filter(dorm => dorm.floor == floor);
        }
        
        // 根据类型排序
        switch (type) {
            case 'saving':
                dorms.sort((a, b) => b.savedEnergy - a.savedEnergy);
                break;
            case 'progress':
                dorms.sort((a, b) => b.progress - a.progress);
                break;
            case 'total':
                dorms.sort((a, b) => a.totalEnergy - b.totalEnergy);
                break;
        }
        
        // 只返回前20名
        return dorms.slice(0, 20).map(dorm => ({
            dormNumber: dorm.dormNumber,
            building: dorm.building,
            floor: dorm.floor,
            savedEnergy: dorm.savedEnergy.toFixed(1),
            progress: dorm.progress.toFixed(1),
            special: dorm.special,
            specialReason: dorm.specialReason // 添加特殊情况说明
        }));
    }

    // 获取优秀寝室数据
    static async getExcellentDorms() {
        await this.delay(300);
        
        const dorms = this.getFixedDorms(); // 使用固定的数据
        
        // 选择节约电量前5的寝室
        return dorms
            .sort((a, b) => b.savedEnergy - a.savedEnergy)
            .slice(0, 5)
            .map(dorm => ({
                dormNumber: dorm.dormNumber,
                building: dorm.building,
                floor: dorm.floor,
                savedEnergy: dorm.savedEnergy.toFixed(1),
                progress: Math.max(0, dorm.progress).toFixed(1) // 确保进步幅度为正
            }));
    }

    // 获取图表数据
    static async getChartData(period = 'day') {
        await this.delay(400);
        
        const labels = this.getChartLabels(period);
        const data = labels.map(() => Math.random() * 100 + 20);
        
        return {
            labels: labels,
            datasets: [
                {
                    label: '用电量 (度)',
                    data: data,
                    borderColor: '#00d4aa',
                    backgroundColor: 'rgba(0, 212, 170, 0.15)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: '节约电量 (度)',
                    data: data.map(value => value * 0.3 + Math.random() * 10),
                    borderColor: '#7c3aed',
                    backgroundColor: 'rgba(124, 58, 237, 0.15)',
                    tension: 0.4,
                    fill: true
                }
            ]
        };
    }

    // 获取图表标签
    static getChartLabels(period) {
        switch (period) {
            case 'day':
                return ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
            case 'week':
                return ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
            case 'month':
                return ['第1周', '第2周', '第3周', '第4周'];
            default:
                return ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
        }
    }

    // 获取寝室详情
    static async getDormDetail(dormId) {
        await this.delay(200);
        
        const dorms = this.getFixedDorms();
        // 根据ID查找寝室，如果没有找到则返回第一个
        const dorm = dorms.find(d => d.id === dormId) || dorms[0];
        return dorm;
    }

    // 提交授权申请
    static async submitAuthorization(dormInfo) {
        await this.delay(800);
        
        // 模拟授权成功
        return {
            success: true,
            message: '授权申请已提交，等待审核',
            authId: Math.random().toString(36).substr(2, 9)
        };
    }

    // 提交反馈
    static async submitFeedback(feedbackData) {
        await this.delay(600);
        
        return {
            success: true,
            message: '反馈已提交，感谢您的意见',
            feedbackId: Math.random().toString(36).substr(2, 9)
        };
    }

    // 获取节能贴士
    static async getEnergyTips() {
        await this.delay(300);
        
        const tips = [
            "及时关闭不使用的电器插座，避免待机耗电",
            "使用节能灯泡，比普通白炽灯节能80%",
            "合理使用空调，夏季温度设置在26℃以上",
            "充分利用自然光，减少白天开灯时间",
            "电器不用时彻底断电，避免 phantom load",
            "选择能效等级高的电器产品",
            "定期清理电器灰尘，保持良好散热",
            "使用定时插座控制电器使用时间",
            "多人共用电器，提高使用效率",
            "养成随手关灯的好习惯"
        ];
        
        return tips[Math.floor(Math.random() * tips.length)];
    }

    // 模拟延迟
    static delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // 实际的API调用方法（连接到真实后端时使用）
    static async fetchFromServer(endpoint, options = {}) {
        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API调用失败:', error);
            throw error;
        }
    }

    // 实际的后端API方法占位
    static async getRealRankingData(filters) {
        // 实际项目中这里会调用真实的后端API
        // return this.fetchFromServer('/ranking', {
        //     method: 'POST',
        //     body: JSON.stringify(filters)
        // });
        
        // 目前返回模拟数据
        return this.getRankingData(filters);
    }

    static async getRealChartData(period) {
        // 实际项目中这里会调用真实的后端API
        // return this.fetchFromServer(`/chart?period=${period}`);
        
        // 目前返回模拟数据
        return this.getChartData(period);
    }
}

// 全局API对象
window.API = API;
