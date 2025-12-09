const activeUsers = new Map(); // userId -> { campusId, socketId, lastSeen }
const campusCounts = new Map(); // campusId -> count

const ActiveUserService = {
    addUser: ({ userId, campusId, socketId }) => {
        if (!userId) return;
        
        // Remove old entry if slightly different (update socketId)
        if (activeUsers.has(userId)) {
           // check if campus changed, though unlikely in session
           const prev = activeUsers.get(userId);
           if (prev.campusId !== campusId) {
                campusCounts.set(prev.campusId, (campusCounts.get(prev.campusId) || 1) - 1);
           }
        } else {
             // New user
             campusCounts.set(campusId, (campusCounts.get(campusId) || 0) + 1);
        }

        activeUsers.set(userId, { campusId, socketId, lastSeen: Date.now() });
    },

    removeUser: (userId) => {
        if (!activeUsers.has(userId)) return;
        const user = activeUsers.get(userId);
        
        campusCounts.set(user.campusId, Math.max(0, (campusCounts.get(user.campusId) || 1) - 1));
        activeUsers.delete(userId);
    },

    heartbeat: (userId) => {
        if (activeUsers.has(userId)) {
            const user = activeUsers.get(userId);
            user.lastSeen = Date.now();
            activeUsers.set(userId, user);
        }
    },

    cleanup: (thresholdMs = 60000) => {
        const now = Date.now();
        activeUsers.forEach((data, userId) => {
            if (now - data.lastSeen > thresholdMs) {
                ActiveUserService.removeUser(userId);
            }
        });
    },

    getStats: () => {
        const total = activeUsers.size;
        
        // Group users by campus
        const campusMap = {}; // campusId -> [userIds]
        
        activeUsers.forEach((data, userId) => {
            if(!campusMap[data.campusId]) campusMap[data.campusId] = [];
            campusMap[data.campusId].push(userId);
        });

        // Convert map to array for JSON
        const campusWise = [];
        for(const [campusId, users] of Object.entries(campusMap)) {
            campusWise.push({ campusId, count: users.length, users });
        }
        
        return { total, campusWise };
    },
    
    // For quick lookup of disconnected socket
    removeBySocketId: (socketId) => {
        // Inefficient iteration but Map size is active users, typically manageable
        // Or maintain socketId -> userId map. Let's do iteration for now.
        for (const [userId, data] of activeUsers.entries()) {
            if (data.socketId === socketId) {
                ActiveUserService.removeUser(userId);
                return userId; // Return cleared userId
            }
        }
    }
};

module.exports = ActiveUserService;
