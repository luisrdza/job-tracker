import { salaryPayload } from "../utils/salaryPayload";

describe("salaryPayload", () => {
    it("returns salary_max value correctly", () => {
        const salaryObj = salaryPayload(20000);
        const key = Object.keys(salaryObj);
        expect(key).toEqual(["salary_max"]);
        expect(salaryObj).toEqual({ salary_max: 20000 });
    });

    it("returns salary_max value correctly with numeric string", () => {
        const salaryObj = salaryPayload("20000");
        const key = Object.keys(salaryObj);
        expect(key).toEqual(["salary_max"]);
        expect(salaryObj).toEqual({ salary_max: 20000 });
    });

    it("does not return salary_max property for non numeric string value", () => {
        const salaryObj = salaryPayload("xyz");
        const key = Object.keys(salaryObj);
        expect(key).toEqual([]);
    });

    it("does not return salary_max property for empty string", () => {
        const salaryObj = salaryPayload("  ");
        const key = Object.keys(salaryObj);
        expect(key).toEqual([]);
    });

    it("does not return salary_max property for negative number", () => {
        const salaryObj = salaryPayload(-5);
        const key = Object.keys(salaryObj);
        expect(key).toEqual([]);
    });

    it("does not return salary_max property for negative string number", () => {
        const salaryObj = salaryPayload("-5");
        const key = Object.keys(salaryObj);
        expect(key).toEqual([]);
    });

    it("does not return salary_max property for number with decimals", () => {
        const salaryObj = salaryPayload(1.5);
        const key = Object.keys(salaryObj);
        expect(key).toEqual([]);
    });

    it("does not return salary_max property for string number with decimals", () => {
        const salaryObj = salaryPayload("1.5");
        const key = Object.keys(salaryObj);
        expect(key).toEqual([]);
    });

    it("does not return salary_max property for 1e3 value", () => {
        const salaryObj = salaryPayload("1e3");
        const key = Object.keys(salaryObj);
        expect(key).toEqual([]);
    });

    it("does not return salary_max property for 0x10 value", () => {
        const salaryObj = salaryPayload("0x10");
        const key = Object.keys(salaryObj);
        expect(key).toEqual([]);
    });
});