"""
Seed Pattern Library Data (P-001 ~ P-007)
Run this script to initialize the pattern library in PostgreSQL
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal, engine, Base
from models.db_models import Pattern, PatternCheckpoint, EvidenceType
from sqlalchemy import text


def create_schema_and_tables():
    """Create schema and tables"""
    from config import settings
    
    with engine.connect() as conn:
        conn.execute(text(f"CREATE SCHEMA IF NOT EXISTS {settings.DB_SCHEMA}"))
        conn.commit()
    
    Base.metadata.create_all(bind=engine)
    print("✓ Schema and tables created")


def seed_patterns(db):
    """Seed pattern library data"""
    
    patterns_data = [
        # P-001: N-Way Matching
        {
            "id": "P-001",
            "name": "N-Way Matching",
            "name_ko": "N-Way 대사",
            "description": "Compare values across N documents to verify consistency (e.g., PO vs Invoice vs GR)",
            "description_ko": "N개 문서 간 특정 필드 값을 대사하여 일치 여부를 검증 (예: 구매주문서 vs 송장 vs 입고증)",
            "parameters_schema": {
                "source_documents": {"type": "array", "min": 2, "description": "Documents to compare"},
                "match_fields": {"type": "array", "description": "Fields to match (amount, quantity, date)"},
                "tolerance": {"type": "number", "description": "Allowed difference"},
                "tolerance_type": {"type": "string", "enum": ["absolute", "percentage"]}
            },
            "checkpoints": [
                {
                    "id": "CP-001-01",
                    "name": "Amount Matching",
                    "name_ko": "금액 대사",
                    "description": "Verify amounts match across documents",
                    "description_ko": "문서 간 금액 일치 확인",
                    "check_method": "amount_matching",
                    "pass_criteria": "Amount difference within tolerance",
                    "pass_criteria_ko": "금액 차이가 허용 오차 이내",
                    "is_default_enabled": True,
                    "display_order": 1
                },
                {
                    "id": "CP-001-02",
                    "name": "Document Existence",
                    "name_ko": "문서 존재 확인",
                    "description": "Verify all required documents exist",
                    "description_ko": "모든 대사 대상 문서 존재 확인",
                    "check_method": "existence_check",
                    "pass_criteria": "All required documents present",
                    "pass_criteria_ko": "모든 필수 문서 존재",
                    "is_default_enabled": True,
                    "display_order": 2
                },
                {
                    "id": "CP-001-03",
                    "name": "Date Sequence",
                    "name_ko": "일자 순서 검증",
                    "description": "Verify transaction dates are in logical sequence",
                    "description_ko": "거래 일자 순서가 논리적인지 검증",
                    "check_method": "date_comparison",
                    "pass_criteria": "Dates in logical order",
                    "pass_criteria_ko": "일자 순서가 논리적",
                    "is_default_enabled": True,
                    "display_order": 3
                },
                {
                    "id": "CP-001-04",
                    "name": "Approver Signature",
                    "name_ko": "승인자 서명 확인",
                    "description": "Verify authorized approver signature exists",
                    "description_ko": "승인권자 서명 존재 여부 확인",
                    "check_method": "authority_check",
                    "pass_criteria": "Valid approver signature present",
                    "pass_criteria_ko": "적정 승인권자 서명 존재",
                    "is_optional": True,
                    "is_default_enabled": False,
                    "display_order": 4
                }
            ]
        },
        
        # P-002: Approval Check
        {
            "id": "P-002",
            "name": "Approval/Authorization Check",
            "name_ko": "승인/결재 권한 확인",
            "description": "Verify proper approval exists with authorized personnel",
            "description_ko": "승인자의 존재와 권한 적정성 확인",
            "parameters_schema": {
                "approval_type": {"type": "string", "description": "Type of approval"},
                "authority_level": {"type": "string", "description": "Required authority level"},
                "amount_threshold": {"type": "number", "description": "Amount requiring higher approval"}
            },
            "checkpoints": [
                {
                    "id": "CP-002-01",
                    "name": "Approver Existence",
                    "name_ko": "승인자 존재 확인",
                    "description": "Verify approver signature/approval exists",
                    "description_ko": "승인자 서명/결재 존재 확인",
                    "check_method": "existence_check",
                    "pass_criteria": "Approval signature present",
                    "pass_criteria_ko": "승인 서명 존재",
                    "is_default_enabled": True,
                    "display_order": 1
                },
                {
                    "id": "CP-002-02",
                    "name": "Authority Level",
                    "name_ko": "권한 수준 확인",
                    "description": "Verify approver has required authority level",
                    "description_ko": "승인자가 필요 권한 수준 보유 확인",
                    "check_method": "authority_check",
                    "pass_criteria": "Approver meets authority requirement",
                    "pass_criteria_ko": "승인자가 권한 요건 충족",
                    "is_default_enabled": True,
                    "display_order": 2
                },
                {
                    "id": "CP-002-03",
                    "name": "Approval Date",
                    "name_ko": "승인 일자 확인",
                    "description": "Verify approval date is appropriate",
                    "description_ko": "승인 일자 적정성 확인",
                    "check_method": "date_comparison",
                    "pass_criteria": "Approval date within valid period",
                    "pass_criteria_ko": "승인 일자가 유효 기간 내",
                    "is_default_enabled": True,
                    "display_order": 3
                },
                {
                    "id": "CP-002-04",
                    "name": "Amount Threshold",
                    "name_ko": "금액 기준 확인",
                    "description": "Verify appropriate approval for amount",
                    "description_ko": "금액에 따른 적정 승인 확인",
                    "check_method": "amount_matching",
                    "pass_criteria": "Approval level matches amount",
                    "pass_criteria_ko": "승인 수준이 금액에 부합",
                    "is_optional": True,
                    "is_default_enabled": True,
                    "display_order": 4
                }
            ]
        },
        
        # P-003: Period Cutoff
        {
            "id": "P-003",
            "name": "Period Cutoff Review",
            "name_ko": "기간 마감 검토",
            "description": "Verify transactions are recorded in the correct period",
            "description_ko": "특정 기간 경계에서의 컷오프 적정성 확인",
            "parameters_schema": {
                "cutoff_date": {"type": "date", "description": "Period end date"},
                "transaction_types": {"type": "array", "description": "Transaction types to review"},
                "lookback_days": {"type": "number", "description": "Days before cutoff to review"}
            },
            "checkpoints": [
                {
                    "id": "CP-003-01",
                    "name": "Transaction Date",
                    "name_ko": "거래 일자 확인",
                    "description": "Verify transaction date vs recording date",
                    "description_ko": "거래 일자와 기록 일자 확인",
                    "check_method": "date_comparison",
                    "pass_criteria": "Transaction in correct period",
                    "pass_criteria_ko": "거래가 정확한 기간에 기록",
                    "is_default_enabled": True,
                    "display_order": 1
                },
                {
                    "id": "CP-003-02",
                    "name": "Supporting Documents",
                    "name_ko": "증빙 서류 일자",
                    "description": "Verify supporting document dates",
                    "description_ko": "증빙 서류 일자 확인",
                    "check_method": "date_comparison",
                    "pass_criteria": "Document dates support period",
                    "pass_criteria_ko": "서류 일자가 기간 지원",
                    "is_default_enabled": True,
                    "display_order": 2
                },
                {
                    "id": "CP-003-03",
                    "name": "Accrual/Deferral",
                    "name_ko": "발생/이연 적정성",
                    "description": "Verify accruals and deferrals are appropriate",
                    "description_ko": "발생 및 이연 항목 적정성 확인",
                    "check_method": "calculation_verify",
                    "pass_criteria": "Accruals/deferrals properly recorded",
                    "pass_criteria_ko": "발생/이연 적정 기록",
                    "is_default_enabled": True,
                    "display_order": 3
                }
            ]
        },
        
        # P-004: System Auto Control
        {
            "id": "P-004",
            "name": "System Automated Control",
            "name_ko": "시스템 자동 통제",
            "description": "Verify system-enforced controls are properly configured",
            "description_ko": "ERP 등 시스템의 자동 통제 설정 확인",
            "parameters_schema": {
                "system_name": {"type": "string", "description": "System name (e.g., SAP, Oracle)"},
                "control_type": {"type": "string", "description": "Type of system control"},
                "config_parameters": {"type": "object", "description": "System configuration to verify"}
            },
            "checkpoints": [
                {
                    "id": "CP-004-01",
                    "name": "Config Active",
                    "name_ko": "설정 활성화 확인",
                    "description": "Verify control configuration is active",
                    "description_ko": "통제 설정이 활성화되어 있는지 확인",
                    "check_method": "system_config_check",
                    "pass_criteria": "Control configuration active",
                    "pass_criteria_ko": "통제 설정 활성화됨",
                    "is_default_enabled": True,
                    "display_order": 1
                },
                {
                    "id": "CP-004-02",
                    "name": "Parameter Values",
                    "name_ko": "파라미터 값 확인",
                    "description": "Verify control parameters are set correctly",
                    "description_ko": "통제 파라미터가 정확히 설정되었는지 확인",
                    "check_method": "system_config_check",
                    "pass_criteria": "Parameters match requirements",
                    "pass_criteria_ko": "파라미터가 요건에 부합",
                    "is_default_enabled": True,
                    "display_order": 2
                },
                {
                    "id": "CP-004-03",
                    "name": "No Override",
                    "name_ko": "우회 없음 확인",
                    "description": "Verify no unauthorized overrides occurred",
                    "description_ko": "비인가 우회가 없었는지 확인",
                    "check_method": "existence_check",
                    "pass_criteria": "No unauthorized overrides",
                    "pass_criteria_ko": "비인가 우회 없음",
                    "is_default_enabled": True,
                    "display_order": 3
                }
            ]
        },
        
        # P-005: Analytical Review
        {
            "id": "P-005",
            "name": "Analytical Review",
            "name_ko": "분석적 검토",
            "description": "Period-over-period or budget variance analysis",
            "description_ko": "기간 간 또는 예산 대비 변동 분석",
            "parameters_schema": {
                "comparison_type": {"type": "string", "enum": ["period_over_period", "budget_vs_actual", "trend"]},
                "threshold_percentage": {"type": "number", "description": "Variance threshold %"},
                "threshold_amount": {"type": "number", "description": "Variance threshold amount"}
            },
            "checkpoints": [
                {
                    "id": "CP-005-01",
                    "name": "Variance Calculation",
                    "name_ko": "변동 계산",
                    "description": "Calculate variance against comparison base",
                    "description_ko": "비교 기준 대비 변동 계산",
                    "check_method": "variance_analysis",
                    "pass_criteria": "Variance calculated correctly",
                    "pass_criteria_ko": "변동이 정확히 계산됨",
                    "is_default_enabled": True,
                    "display_order": 1
                },
                {
                    "id": "CP-005-02",
                    "name": "Threshold Check",
                    "name_ko": "기준 초과 확인",
                    "description": "Identify variances exceeding threshold",
                    "description_ko": "기준을 초과하는 변동 식별",
                    "check_method": "variance_analysis",
                    "pass_criteria": "Significant variances identified",
                    "pass_criteria_ko": "중요 변동 식별됨",
                    "is_default_enabled": True,
                    "display_order": 2
                },
                {
                    "id": "CP-005-03",
                    "name": "Explanation Review",
                    "name_ko": "설명 검토",
                    "description": "Review explanations for significant variances",
                    "description_ko": "중요 변동에 대한 설명 검토",
                    "check_method": "existence_check",
                    "pass_criteria": "Explanations documented",
                    "pass_criteria_ko": "설명이 문서화됨",
                    "is_default_enabled": True,
                    "display_order": 3
                },
                {
                    "id": "CP-005-04",
                    "name": "Management Approval",
                    "name_ko": "경영진 승인",
                    "description": "Verify management review and approval",
                    "description_ko": "경영진 검토 및 승인 확인",
                    "check_method": "authority_check",
                    "pass_criteria": "Management approved review",
                    "pass_criteria_ko": "경영진이 검토 승인",
                    "is_default_enabled": True,
                    "display_order": 4
                }
            ]
        },
        
        # P-006: Access Control
        {
            "id": "P-006",
            "name": "Access Control Review",
            "name_ko": "접근권한 통제",
            "description": "Review system access rights and segregation of duties",
            "description_ko": "시스템 접근 권한 및 직무분리 검증",
            "parameters_schema": {
                "system_name": {"type": "string", "description": "System to review"},
                "review_scope": {"type": "string", "enum": ["all_users", "privileged", "new_users", "terminated"]},
                "sod_matrix": {"type": "object", "description": "Segregation of duties matrix"}
            },
            "checkpoints": [
                {
                    "id": "CP-006-01",
                    "name": "Access List Review",
                    "name_ko": "접근 목록 검토",
                    "description": "Review user access list for appropriateness",
                    "description_ko": "사용자 접근 목록 적정성 검토",
                    "check_method": "access_review",
                    "pass_criteria": "Access rights appropriate",
                    "pass_criteria_ko": "접근 권한 적정",
                    "is_default_enabled": True,
                    "display_order": 1
                },
                {
                    "id": "CP-006-02",
                    "name": "SoD Conflicts",
                    "name_ko": "직무분리 위반",
                    "description": "Identify segregation of duties conflicts",
                    "description_ko": "직무분리 위반 식별",
                    "check_method": "sod_check",
                    "pass_criteria": "No SoD conflicts or mitigated",
                    "pass_criteria_ko": "직무분리 위반 없음 또는 완화",
                    "is_default_enabled": True,
                    "display_order": 2
                },
                {
                    "id": "CP-006-03",
                    "name": "Privileged Access",
                    "name_ko": "특권 접근 검토",
                    "description": "Review privileged/admin access",
                    "description_ko": "특권/관리자 접근 검토",
                    "check_method": "access_review",
                    "pass_criteria": "Privileged access justified",
                    "pass_criteria_ko": "특권 접근 정당화됨",
                    "is_default_enabled": True,
                    "display_order": 3
                },
                {
                    "id": "CP-006-04",
                    "name": "Terminated Users",
                    "name_ko": "퇴직자 접근 확인",
                    "description": "Verify terminated users removed",
                    "description_ko": "퇴직자 접근 권한 제거 확인",
                    "check_method": "existence_check",
                    "pass_criteria": "No active terminated users",
                    "pass_criteria_ko": "퇴직자 활성 계정 없음",
                    "is_default_enabled": True,
                    "display_order": 4
                }
            ]
        },
        
        # P-007: Reconciliation
        {
            "id": "P-007",
            "name": "Account Reconciliation",
            "name_ko": "계정 조정",
            "description": "Reconcile sub-ledger to general ledger or external sources",
            "description_ko": "보조원장과 총계정원장 간 조정 또는 외부 소스와 대사",
            "parameters_schema": {
                "reconciliation_type": {"type": "string", "enum": ["subledger_to_gl", "bank", "intercompany", "third_party"]},
                "tolerance": {"type": "number", "description": "Reconciling difference tolerance"},
                "aging_threshold": {"type": "number", "description": "Days for aging analysis"}
            },
            "checkpoints": [
                {
                    "id": "CP-007-01",
                    "name": "Balance Agreement",
                    "name_ko": "잔액 일치 확인",
                    "description": "Verify balances agree or differences explained",
                    "description_ko": "잔액 일치 또는 차이 설명 확인",
                    "check_method": "balance_reconcile",
                    "pass_criteria": "Balances reconciled",
                    "pass_criteria_ko": "잔액 조정됨",
                    "is_default_enabled": True,
                    "display_order": 1
                },
                {
                    "id": "CP-007-02",
                    "name": "Reconciling Items",
                    "name_ko": "조정 항목 검토",
                    "description": "Review reconciling items for validity",
                    "description_ko": "조정 항목 유효성 검토",
                    "check_method": "existence_check",
                    "pass_criteria": "Reconciling items valid",
                    "pass_criteria_ko": "조정 항목 유효",
                    "is_default_enabled": True,
                    "display_order": 2
                },
                {
                    "id": "CP-007-03",
                    "name": "Aging Analysis",
                    "name_ko": "연령 분석",
                    "description": "Review aging of reconciling items",
                    "description_ko": "조정 항목 연령 분석",
                    "check_method": "date_comparison",
                    "pass_criteria": "No aged items beyond threshold",
                    "pass_criteria_ko": "기준 초과 장기 항목 없음",
                    "is_default_enabled": True,
                    "display_order": 3
                },
                {
                    "id": "CP-007-04",
                    "name": "Preparer/Reviewer",
                    "name_ko": "작성자/검토자 확인",
                    "description": "Verify preparer and reviewer signatures",
                    "description_ko": "작성자 및 검토자 서명 확인",
                    "check_method": "authority_check",
                    "pass_criteria": "Both signatures present",
                    "pass_criteria_ko": "양측 서명 존재",
                    "is_default_enabled": True,
                    "display_order": 4
                }
            ]
        }
    ]
    
    # Insert patterns and checkpoints
    for pattern_data in patterns_data:
        checkpoints_data = pattern_data.pop("checkpoints")
        
        # Create pattern
        pattern = Pattern(**pattern_data)
        db.add(pattern)
        db.flush()
        
        # Create checkpoints
        for cp_data in checkpoints_data:
            cp_data["pattern_id"] = pattern.id
            checkpoint = PatternCheckpoint(**cp_data)
            db.add(checkpoint)
    
    db.commit()
    print(f"✓ {len(patterns_data)} patterns with checkpoints seeded")


def seed_evidence_types(db):
    """Seed common evidence types"""
    
    evidence_types = [
        {"id": "ET-001", "name": "Purchase Order", "name_ko": "구매주문서", "expected_format": "PDF"},
        {"id": "ET-002", "name": "Invoice", "name_ko": "송장/인보이스", "expected_format": "PDF"},
        {"id": "ET-003", "name": "Goods Receipt", "name_ko": "입고증", "expected_format": "PDF"},
        {"id": "ET-004", "name": "Approval Document", "name_ko": "승인문서", "expected_format": "PDF"},
        {"id": "ET-005", "name": "Reconciliation Report", "name_ko": "대사보고서", "expected_format": "Excel"},
        {"id": "ET-006", "name": "System Screenshot", "name_ko": "시스템 스크린샷", "expected_format": "Image"},
        {"id": "ET-007", "name": "Contract", "name_ko": "계약서", "expected_format": "PDF"},
        {"id": "ET-008", "name": "Bank Statement", "name_ko": "은행명세서", "expected_format": "PDF"},
        {"id": "ET-009", "name": "Journal Entry", "name_ko": "전표", "expected_format": "Excel"},
        {"id": "ET-010", "name": "Access Report", "name_ko": "접근권한 보고서", "expected_format": "Excel"},
        {"id": "ET-011", "name": "Variance Analysis", "name_ko": "변동분석표", "expected_format": "Excel"},
        {"id": "ET-012", "name": "Aging Report", "name_ko": "연령분석표", "expected_format": "Excel"},
        {"id": "ET-013", "name": "Sales Ledger", "name_ko": "매출원장", "expected_format": "Excel"},
        {"id": "ET-014", "name": "Shipping Document", "name_ko": "출하내역", "expected_format": "Excel"},
    ]
    
    for et_data in evidence_types:
        et = EvidenceType(**et_data)
        db.add(et)
    
    db.commit()
    print(f"✓ {len(evidence_types)} evidence types seeded")


def main():
    """Main function to seed all data"""
    print("\n=== Seeding Pattern Library ===\n")
    
    # Create schema and tables
    create_schema_and_tables()
    
    db = SessionLocal()
    try:
        # Check if already seeded
        existing = db.query(Pattern).count()
        if existing > 0:
            print(f"! Database already has {existing} patterns. Skipping seed.")
            print("  To re-seed, delete existing data first.")
            return
        
        # Seed data
        seed_patterns(db)
        seed_evidence_types(db)
        
        print("\n=== Seeding Complete ===\n")
        
    except Exception as e:
        print(f"✗ Error: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
