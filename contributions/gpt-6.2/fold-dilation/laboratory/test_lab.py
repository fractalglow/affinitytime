"""Small deterministic smoke checks, separate from research trials."""
import unittest
from lab import Agent, Ledger, Epoch, Task, truth, workload, experiment
from lab_v02 import Lean
class Tests(unittest.TestCase):
    def test_invalidation(self):
        a=Agent('lru');a.cache[3]=1;a.cache[12]=0
        L=Ledger(20);a.begin(Epoch(1,1,()),L)
        self.assertEqual(dict(a.cache),{12:0})
        self.assertEqual(a.tot['invalidations'],1)
    def test_xor(self):
        a=Agent('twohit');a.cache[3]=truth(5,3);a.cache[12]=truth(5,12)
        L=Ledger(20)
        self.assertEqual(a.answer(Task(15,0,2,None),5,L),truth(5,15))
        self.assertEqual(L.parts['xor'],12)
    def test_critical_reserve(self):
        a=Lean('lean-pooled')
        t=Task(255,0,5,None);a.history.extend([t,t]);a.critical_seen=1
        L=Ledger(15)
        a.admit(t,1,L)
        self.assertNotIn(255,a.cache)
        self.assertEqual(L.parts['write'],0)
    def test_ledger(self):
        L=Ledger(1)
        self.assertFalse(L.pay('x',5));self.assertEqual(L.remaining,4)
        self.assertTrue(L.pay('x',4));self.assertFalse(L.pay('x',1))
    def test_lean_replay(self):
        w=workload(510,'churn')
        self.assertEqual(Lean('lean-context').run(w,20),Lean('lean-context').run(w,20))
    def test_v01_smoke_replay(self):
        self.assertEqual(experiment('smoke')['sha256_without_runtime'],experiment('smoke')['sha256_without_runtime'])
if __name__=='__main__':unittest.main()
