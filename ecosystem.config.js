module.exports = {
  apps : [
    {
      name: "favelab-backend",
      script: "venv/Scripts/python.exe",
      args: "-m uvicorn main:app --host 0.0.0.0 --port 8000",
      cwd: "./backend",
      watch: false,
      restart_delay: 3000,
      env: {
        NODE_ENV: "production",
      }
    },
    {
      name: "favelab-frontend",
      script: "node_modules/next/dist/bin/next",
      args: "start",
      cwd: "./frontend",
      watch: false,
      env: {
        PORT: 3000,
        NODE_ENV: "production",
      }
    }
  ]
}
