// 主应用程序逻辑
class EnergyRankingApp {
    constructor() {
        this.currentPeriod = 'day';
        this.currentTab = 'saving';
        this.currentBuilding = 'all';
        this.currentFloor = 'all';
        this.countersAnimated = false;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadData();
        this.setupNavigation();
        this.setupCounterAnimation();
        this.setupParallaxEffects();
        this.setupCardTiltEffects();
        this.addPageLoadAnimation();
    }

    setupEventListeners() {
        // 时间选择器事件 - 使用事件委托处理点击在子元素上的情况
        document.querySelectorAll('.time-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.target.closest('.time-btn');
                if (target && target.dataset.period) {
                    this.handleTimePeriodChange(target.dataset.period);
                }
            });
        });

        // 排行榜标签页事件
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.target.closest('.tab-btn');
                if (target && target.dataset.tab) {
                    this.handleTabChange(target.dataset.tab);
                }
            });
        });

        // 筛选器事件
        const buildingFilter = document.getElementById('buildingFilter');
        if (buildingFilter) {
            buildingFilter.addEventListener('change', (e) => {
                this.handleFilterChange('building', e.target.value);
            });
        }

        const floorFilter = document.getElementById('floorFilter');
        if (floorFilter) {
            floorFilter.addEventListener('change', (e) => {
                this.handleFilterChange('floor', e.target.value);
            });
        }

        // 导航链接事件 - 修复点击子元素时获取href的问题
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const navLink = e.target.closest('.nav-link');
                if (navLink) {
                    const href = navLink.getAttribute('href');
                    if (href) {
                        this.handleNavigation(href.substring(1));
                    }
                }
            });
        });

        // 授权按钮事件
        const authBtn = document.querySelector('.btn-auth');
        if (authBtn) {
            authBtn.addEventListener('click', () => {
                this.handleAuth();
            });
        }

        // 反馈表单提交事件
        const feedbackForm = document.getElementById('feedbackForm');
        if (feedbackForm) {
            feedbackForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFeedbackSubmit();
            });
        }
    }

    setupNavigation() {
        // 处理页面加载时的hash路由
        const hash = window.location.hash.substring(1);
        if (hash) {
            this.handleNavigation(hash);
        }
    }

    async loadData() {
        try {
            // 加载排行榜数据
            const rankingData = await API.getRankingData({
                period: this.currentPeriod,
                type: this.currentTab,
                building: this.currentBuilding,
                floor: this.currentFloor
            });
            
            this.renderRanking(rankingData);

            // 加载优秀寝室数据
            const excellentData = await API.getExcellentDorms();
            this.renderExcellentDorms(excellentData);

            // 加载图表数据
            const chartData = await API.getChartData(this.currentPeriod);
            ChartManager.renderEnergyChart(chartData);

            // 更新统计数据
            this.updateStats();

        } catch (error) {
            console.error('加载数据失败:', error);
            this.showError('数据加载失败，请稍后重试');
        }
    }

    handleTimePeriodChange(period) {
        this.currentPeriod = period;
        
        // 更新按钮状态
        document.querySelectorAll('.time-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.period === period);
        });

        this.loadData();
    }

    handleTabChange(tab) {
        this.currentTab = tab;
        
        // 更新标签页状态
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });

        this.loadData();
    }

    handleFilterChange(type, value) {
        if (type === 'building') {
            this.currentBuilding = value;
        } else if (type === 'floor') {
            this.currentFloor = value;
        }

        this.loadData();
    }

    handleNavigation(section) {
        // 隐藏所有区域
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // 显示目标区域
        const targetSection = document.getElementById(section);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // 更新导航链接状态
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${section}`);
        });

        // 更新URL hash
        window.location.hash = section;
    }

    renderRanking(data) {
        const rankingList = document.getElementById('rankingList');
        rankingList.innerHTML = '';

        if (data.length === 0) {
            rankingList.innerHTML = '<div class="no-data">暂无数据</div>';
            return;
        }

        data.forEach((item, index) => {
            const rankingItem = this.createRankingItem(item, index + 1);
            rankingList.appendChild(rankingItem);
        });
    }

    createRankingItem(item, rank) {
        const div = document.createElement('div');
        div.className = `ranking-item rank-${rank} ${rank <= 3 ? 'top-3' : ''} ${item.special ? 'special' : ''}`;
        
        div.innerHTML = `
            <div class="rank-number">${rank}</div>
            <div class="rank-info">
                <div class="dorm-name">${item.dormNumber}</div>
                <div class="dorm-location">${item.building}号楼 ${item.floor}层</div>
                <div class="rank-stats">
                    <div class="stat-item">
                        <span class="stat-label">节约电量:</span>
                        <span class="stat-value">${item.savedEnergy}度</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">进步幅度:</span>
                        <span class="stat-value ${item.progress < 0 ? 'negative' : ''}">${item.progress > 0 ? '+' : ''}${item.progress}%</span>
                    </div>
                </div>
            </div>
            ${item.special ? '<span class="special-tag">特殊情况</span>' : ''}
        `;

        return div;
    }

    renderExcellentDorms(data) {
        const excellentGrid = document.querySelector('.excellent-grid');
        excellentGrid.innerHTML = '';

        data.forEach((dorm, index) => {
            const card = this.createExcellentCard(dorm, index + 1);
            excellentGrid.appendChild(card);
        });
    }

    createExcellentCard(dorm, rank) {
        const div = document.createElement('div');
        div.className = 'excellent-card';
        
        div.innerHTML = `
            <div class="excellent-rank">${rank}</div>
            <div class="excellent-name">${dorm.dormNumber}</div>
            <div class="excellent-stats">
                ${dorm.building}号楼 ${dorm.floor}层<br>
                节约电量: ${dorm.savedEnergy}度<br>
                进步幅度: +${dorm.progress}%
            </div>
            <div class="excellent-award">优秀环保寝室</div>
        `;

        return div;
    }

    updateStats() {
        // 这里可以添加实时更新统计数据的逻辑
        // 目前使用静态数据，实际应用中可以从API获取
    }

    handleAuth() {
        this.showAuthForm();
    }

    showAuthForm() {
        const formHtml = `
            <div class="auth-popup">
                <div class="auth-content">
                    <h3>寝室授权申请</h3>
                    <p>请输入您的寝室信息进行授权</p>
                    <form id="authForm">
                        <div class="form-group">
                            <label for="buildingSection">楼栋区域:</label>
                            <select id="buildingSection" required>
                                <option value="">请选择区域</option>
                                <option value="A">A座</option>
                                <option value="B">B座</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="buildingNumber">楼栋号:</label>
                            <select id="buildingNumber" required>
                                <option value="">请选择楼栋</option>
                                <option value="01">1号楼</option>
                                <option value="02">2号楼</option>
                                <option value="03">3号楼</option>
                                <option value="04">4号楼</option>
                                <option value="05">5号楼</option>
                                <option value="06">6号楼</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="room">宿舍号:</label>
                            <input type="number" id="room" min="101" max="699" placeholder="如：317" required>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn-cancel">取消</button>
                            <button type="submit" class="btn-submit">确认授权</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        const popup = document.createElement('div');
        popup.innerHTML = formHtml;
        document.body.appendChild(popup);

        // 添加表单提交事件
        const form = popup.querySelector('#authForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitAuthForm(popup);
        });

        // 添加取消事件
        const cancelBtn = popup.querySelector('.btn-cancel');
        cancelBtn.addEventListener('click', () => {
            popup.remove();
        });

        // 点击背景关闭
        popup.addEventListener('click', (e) => {
            if (e.target === popup) {
                popup.remove();
            }
        });
    }

    submitAuthForm(popup) {
        const buildingSection = document.getElementById('buildingSection').value;
        const buildingNumber = document.getElementById('buildingNumber').value;
        const room = document.getElementById('room').value;

        if (!buildingSection || !buildingNumber || !room) {
            this.showError('请填写完整的寝室信息');
            return;
        }

        const dormNumber = `${buildingSection}${buildingNumber}-${room}`;
        
        // 模拟授权成功
        popup.remove();
        this.showSuccess(`寝室 ${dormNumber} 授权成功！您的寝室已加入节能排名`);
        
        // 这里可以添加实际的API调用
        // API.submitAuthorization({ buildingSection, buildingNumber, room });
    }

    // 处理反馈表单提交
    handleFeedbackSubmit() {
        const feedbackType = document.getElementById('feedbackType').value;
        const feedbackContent = document.getElementById('feedbackContent').value.trim();
        
        if (!feedbackContent) {
            this.showError('请输入反馈内容');
            return;
        }
        
        // 创建反馈数据
        const feedback = {
            type: feedbackType,
            content: feedbackContent,
            timestamp: new Date().toISOString(),
            id: Date.now()
        };
        
        // 保存到 localStorage
        this.saveFeedback(feedback);
        
        // 显示成功消息
        this.showSuccess('感谢您的反馈！我们会认真阅读并不断改进。');
        
        // 清空表单
        document.getElementById('feedbackContent').value = '';
        document.getElementById('feedbackType').selectedIndex = 0;
    }
    
    // 保存反馈到 localStorage
    saveFeedback(feedback) {
        // 获取现有反馈列表
        let feedbacks = [];
        try {
            const stored = localStorage.getItem('energy_ranking_feedbacks');
            if (stored) {
                feedbacks = JSON.parse(stored);
            }
        } catch (e) {
            console.error('读取反馈记录失败:', e);
        }
        
        // 添加新反馈
        feedbacks.push(feedback);
        
        // 保存回 localStorage
        try {
            localStorage.setItem('energy_ranking_feedbacks', JSON.stringify(feedbacks));
            console.log('反馈已保存:', feedback);
        } catch (e) {
            console.error('保存反馈失败:', e);
        }
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 2rem;
            border-radius: 10px;
            color: white;
            font-weight: 600;
            z-index: 10000;
            animation: slideInRight 0.3s ease;
        `;

        if (type === 'error') {
            notification.style.background = 'linear-gradient(135deg, #ff6b6b, #ee5a52)';
        } else if (type === 'success') {
            notification.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
        } else {
            notification.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
        }

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // ==========================================
    // 数字滚动动画
    // ==========================================
    setupCounterAnimation() {
        const observerOptions = {
            threshold: 0.3,
            rootMargin: '0px'
        };

        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.countersAnimated) {
                    this.animateCounters();
                    this.countersAnimated = true;
                }
            });
        }, observerOptions);

        const statsSection = document.querySelector('.stats-grid');
        if (statsSection) {
            counterObserver.observe(statsSection);
        }
    }

    animateCounters() {
        const counters = document.querySelectorAll('[data-count]');
        
        counters.forEach(counter => {
            const target = parseFloat(counter.dataset.count);
            const duration = 2000;
            const startTime = performance.now();
            const suffix = counter.dataset.suffix || '';
            const prefix = counter.dataset.prefix || '';
            const decimals = counter.dataset.decimals ? parseInt(counter.dataset.decimals) : 0;
            
            const updateCounter = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Easing function (ease-out-expo)
                const easeOutExpo = 1 - Math.pow(2, -10 * progress);
                const current = target * easeOutExpo;
                
                counter.textContent = prefix + current.toFixed(decimals) + suffix;
                
                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = prefix + target.toFixed(decimals) + suffix;
                }
            };
            
            requestAnimationFrame(updateCounter);
        });
    }

    // ==========================================
    // 视差效果
    // ==========================================
    setupParallaxEffects() {
        const auroraLayers = document.querySelectorAll('.aurora-layer');
        
        if (auroraLayers.length === 0) return;
        
        let ticking = false;
        
        window.addEventListener('mousemove', (e) => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
                    const mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
                    
                    auroraLayers.forEach((layer, index) => {
                        const speed = (index + 1) * 15;
                        const x = mouseX * speed;
                        const y = mouseY * speed;
                        layer.style.transform = `translate(${x}px, ${y}px)`;
                    });
                    
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    // ==========================================
    // 卡片3D倾斜效果
    // ==========================================
    setupCardTiltEffects() {
        const cards = document.querySelectorAll('[data-tilt]');
        
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = (y - centerY) / 10;
                const rotateY = (centerX - x) / 10;
                
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
                card.style.transition = 'transform 0.5s ease';
            });
            
            card.addEventListener('mouseenter', () => {
                card.style.transition = 'none';
            });
        });
    }

    // ==========================================
    // 平滑滚动
    // ==========================================
    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = anchor.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // ==========================================
    // 页面加载动画
    // ==========================================
    addPageLoadAnimation() {
        // 给所有主要元素添加淡入动画
        const animatedElements = document.querySelectorAll('.stat-card, .glass-card, .section');
        
        animatedElements.forEach((el, index) => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, 100 + index * 100);
        });
    }

    // ==========================================
    // 滚动显示动画
    // ==========================================
    setupScrollReveal() {
        const revealElements = document.querySelectorAll('.reveal');
        
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                }
            });
        }, { threshold: 0.1 });
        
        revealElements.forEach(el => revealObserver.observe(el));
    }
}

// ==========================================
// 全局工具函数
// ==========================================

// 节流函数
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// 添加波纹点击效果
function addRippleEffect(element) {
    element.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            animation: ripple 0.6s ease-out;
            pointer-events: none;
        `;
        
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const app = new EnergyRankingApp();
    
    // 添加CSS动画样式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            from {
                transform: scale(0);
                opacity: 1;
            }
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        
        .revealed {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    `;
    document.head.appendChild(style);
    
    // 给按钮添加波纹效果
    document.querySelectorAll('.btn-primary, .tab-btn, .time-btn').forEach(btn => {
        addRippleEffect(btn);
    });
});
