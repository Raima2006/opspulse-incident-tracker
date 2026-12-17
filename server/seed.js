require('dotenv').config();
const mongoose = require('mongoose');
const Runbook = require('./models/Runbook');
const Incident = require('./models/Incident');

const seedData = async () => {
    if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing or empty in server/.env');
  }
  await mongoose.connect(process.env.MONGO_URI);
  await Runbook.deleteMany();
  await Incident.deleteMany();

  const runbooks = await Runbook.insertMany([
    {
      title: 'Kubernetes Pod CrashLoopBackOff Recovery',
      category: 'Compute',
      steps: [
        { stepOrder: 1, instruction: 'Inspect pod logs to identify the crash reason.', command: 'kubectl logs <pod-name> --previous' },
        { stepOrder: 2, instruction: 'Check pod events for OOMKilled or image pull errors.', command: 'kubectl describe pod <pod-name>' },
        { stepOrder: 3, instruction: 'Rollback deployment if issue followed a recent release.', command: 'kubectl rollout undo deployment/<name>' }
      ]
    },
    {
      title: 'MongoDB High CPU / Slow Query Triage',
      category: 'Database',
      steps: [
        { stepOrder: 1, instruction: 'Identify long-running queries currently active.', command: 'db.currentOp({ "secs_running": { "$gte": 5 } })' },
        { stepOrder: 2, instruction: 'Verify missing indexes on the queried collection.', command: 'db.collection.find(...).explain("executionStats")' },
        { stepOrder: 3, instruction: 'Kill blocking operation if safe to do so.', command: 'db.killOp(<opid>)' }
      ]
    },
    {
      title: 'Auth Service Token Verification Failure',
      category: 'Auth',
      steps: [
        { stepOrder: 1, instruction: 'Verify JWT secret matches across API gateway and auth service.', command: 'env | grep JWT_SECRET' },
        { stepOrder: 2, instruction: 'Check Redis session store connectivity.', command: 'redis-cli ping' }
      ]
    }
  ]);

  await Incident.insertMany([
    {
      title: 'Checkout API returning 502 Bad Gateway',
      serviceName: 'checkout-gateway',
      severity: 'SEV-1',
      status: 'Open',
      description: 'Users seeing intermittent 502 errors after latest ingress update.',
      runbookId: runbooks[0]._id,
      timeline: [{ message: 'Incident logged (SEV-1) on checkout-gateway' }]
    },
    {
      title: 'Elevated latency on user profile queries',
      serviceName: 'user-db-cluster',
      severity: 'SEV-2',
      status: 'Investigating',
      description: 'P99 query latency spiked from 45ms to 1.8s.',
      runbookId: runbooks[1]._id,
      completedSteps: [1],
      timeline: [
        { message: 'Incident logged (SEV-2) on user-db-cluster' },
        { message: 'Status changed to Investigating' },
        { message: 'Completed runbook step #1' }
      ]
    },
    {
      title: 'Staging login redirect loop',
      serviceName: 'auth-service',
      severity: 'SEV-3',
      status: 'Resolved',
      description: 'QA unable to sign in on staging environment.',
      rootCause: 'JWT_SECRET rotated in gateway without restarting auth-service pods.',
      runbookId: runbooks[2]._id,
      completedSteps: [1, 2],
      resolvedAt: new Date(Date.now() - 10 * 60000),
      createdAt: new Date(Date.now() - 55 * 60000),
      timeline: [
        { message: 'Incident logged (SEV-3) on auth-service' },
        { message: 'Status changed to Resolved. Root Cause documented.' }
      ]
    }
  ]);

  console.log('Seed data inserted successfully!');
  process.exit();
};

seedData().catch((err) => {
  console.error(err);
  process.exit(1);
});