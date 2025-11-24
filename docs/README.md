# 📚 Documentation Index

Welcome to the **Eterna Lab Order Engine** documentation! This folder contains comprehensive guides and references for understanding, setting up, and using the order execution system.

---

## 🚀 Getting Started

### 1. **[Quickstart Guide](./QUICKSTART.md)**
   - **Quick 5-minute setup** for developers
   - Essential commands and basic usage
   - **Start here** if you want to get up and running fast

### 2. **[Startup Guide](./STARTUP_GUIDE.md)**
   - **Detailed setup instructions** with explanations
   - Step-by-step installation process
   - Environment configuration and troubleshooting

---

## 🎯 Project Understanding

### 3. **[Project Summary](./PROJECT_SUMMARY.md)**
   - **Complete system overview** and architecture
   - Technology stack explanation
   - Key features and capabilities
   - **Read this** to understand what the system does

---

## 🎬 Demo & Testing

### 4. **[Demo Guide](./DEMO_GUIDE.md)**
   - **Visual testing and demonstration** instructions
   - Multiple demo options (HTML, Postman, Terminal, Concurrent)
   - Perfect for presentations and video recordings
   - Screen layout recommendations

---

## 🔧 Technical References

### 5. **[WebSocket Fix Summary](./WEBSOCKET_FIX_SUMMARY.md)**
   - Technical implementation details
   - WebSocket connection handling
   - Troubleshooting common issues

---

## 📖 Documentation Structure

```
docs/
├── README.md                    # This index file
├── QUICKSTART.md               # 5-minute setup guide
├── STARTUP_GUIDE.md            # Detailed installation
├── PROJECT_SUMMARY.md          # System overview
├── DEMO_GUIDE.md              # Testing and demos  
└── WEBSOCKET_FIX_SUMMARY.md   # Technical reference
```

---

## 🎯 Recommended Reading Order

### For **New Developers**:
1. [Project Summary](./PROJECT_SUMMARY.md) - Understand the system
2. [Quickstart Guide](./QUICKSTART.md) - Get it running quickly
3. [Demo Guide](./DEMO_GUIDE.md) - Test and explore features

### For **Detailed Setup**:
1. [Project Summary](./PROJECT_SUMMARY.md) - System overview
2. [Startup Guide](./STARTUP_GUIDE.md) - Comprehensive setup
3. [Demo Guide](./DEMO_GUIDE.md) - Test everything works

### For **Presentations/Demos**:
1. [Demo Guide](./DEMO_GUIDE.md) - Multiple demo options
2. [Project Summary](./PROJECT_SUMMARY.md) - Technical background

### For **Troubleshooting**:
1. [WebSocket Fix Summary](./WEBSOCKET_FIX_SUMMARY.md) - Technical fixes
2. [Startup Guide](./STARTUP_GUIDE.md) - Setup issues
3. [Demo Guide](./DEMO_GUIDE.md) - Testing problems

---

## 🛠️ Quick Commands

### Health Check
```bash
curl http://localhost:3000/health | jq
```

### Run Demo
```bash
open ../websocket-demo.html
```

### Database Check
```bash
docker exec -it order-engine-postgres psql -U postgres -d order_engine \
  -c "SELECT COUNT(*) as total_orders FROM orders;"
```

---

## 🔗 External Resources

- **GitHub Repository**: [Your Repo Link]
- **API Documentation**: Available via Postman collection
- **WebSocket Demo**: `../websocket-demo.html` (in root folder)

---

## 📝 Contributing to Documentation

When adding new documentation:

1. **Place files in this `docs/` folder**
2. **Update this README.md index**
3. **Follow the naming convention**: `FEATURE_GUIDE.md`
4. **Use clear headings and emojis** for easy scanning
5. **Include practical examples** and code snippets

---

## 📞 Need Help?

- Check the **[Troubleshooting](#-recommended-reading-order)** section above
- Review individual guide files for specific issues
- Look at terminal logs for detailed error messages
- Verify Docker containers are running: `docker ps`

---

**Happy coding! 🚀**
